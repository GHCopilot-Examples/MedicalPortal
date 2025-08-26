const { spawn, exec } = require('child_process');
const path = require('path');
require('dotenv').config();

console.log('🏥 Starting BlueKC Healthcare Demo Portal...');
console.log('======================================');

let processes = [];
let isShuttingDown = false;

// Function to cleanup ports and processes before starting
async function cleanupPortsAndProcesses() {
  serviceLog('system', 'Cleaning up existing processes and ports...');
  
  return new Promise((resolve) => {
    // Kill processes using port 5000 (.NET backend)
    exec('lsof -ti:5000 | xargs kill -9 2>/dev/null || true', (error) => {
      // Kill processes using port 3000 (frontend)
      exec('lsof -ti:3000 | xargs kill -9 2>/dev/null || true', (error) => {
        // Kill any existing dotnet processes
        exec('pkill -f "dotnet run" 2>/dev/null || true', (error) => {
          // Kill any existing npm/node processes related to the project
          exec('pkill -f "node.*start.js" 2>/dev/null || true', (error) => {
            serviceLog('system', 'Port and process cleanup completed');
            setTimeout(resolve, 1000); // Wait 1 second for processes to fully terminate
          });
        });
      });
    });
  });
}

// Function to get formatted timestamp
function getTimestamp() {
    const now = new Date();
    const localTime = now.toLocaleString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: false,
        timeZone: 'America/Chicago'
    });
    
    const utcTime = now.toISOString().slice(0, 19) + '+00:00';
    return { localTime, utcTime };
}

// Function to log with service prefix and timestamp
function serviceLog(service, message, showUTC = false) {
    const { localTime, utcTime } = getTimestamp();
    const timestamp = showUTC ? utcTime : localTime;
    
    console.log(`\n'${service.toLowerCase()}'`);
    console.log(`${localTime.split(',')[1].trim()}`);
    console.log(`\n${showUTC ? utcTime : localTime}\n`);
    
    if (message) {
        console.log(`${message}`);
    }
}

// Function to stream MySQL logs in real-time
function streamMySQLLogs() {
    const mysqlLogs = spawn('docker', ['logs', '-f', 'bluekc_mysql'], {
        stdio: 'pipe'
    });
    
    processes.push(mysqlLogs);
    
    mysqlLogs.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
            serviceLog('mysql', output, true);
        }
    });
    
    mysqlLogs.stderr.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
            serviceLog('mysql', output, true);
        }
    });
}

// Cleanup function
const cleanup = () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  
  serviceLog('system', 'Shutting down all services...');
  
  processes.forEach((proc, index) => {
    if (proc && !proc.killed) {
      serviceLog('system', `Stopping service ${index + 1}...`);
      proc.kill('SIGTERM');
    }
  });
  
  // Stop Docker containers
  serviceLog('system', 'Stopping MySQL container...');
  exec('docker stop bluekc_mysql 2>/dev/null || true', { cwd: __dirname }, (err) => {
    exec('docker rm bluekc_mysql 2>/dev/null || true', { cwd: __dirname }, (err) => {
      if (err) {
        serviceLog('system', 'Note: MySQL container may not have been running');
      } else {
        serviceLog('system', 'MySQL container stopped and removed');
      }
      serviceLog('system', 'BlueKC Demo Portal shutdown complete');
      process.exit(0);
    });
  });
};

// Function to check if MySQL database is ready
async function checkMySQLReady() {
  return new Promise((resolve) => {
    const checkConnection = () => {
      const mysql = spawn('docker', ['exec', 'bluekc_mysql', 'mysqladmin', '-u', 'root', '-prootpassword', 'ping'], {
        stdio: 'pipe'
      });
      
      mysql.on('close', (code) => {
        if (code === 0) {
          serviceLog('system', 'MySQL database is ready and responding!');
          resolve();
        } else {
          serviceLog('system', 'MySQL not ready yet, retrying in 3 seconds...');
          setTimeout(checkConnection, 3000);
        }
      });
      
      mysql.on('error', () => {
        serviceLog('system', 'MySQL connection check failed, retrying in 3 seconds...');
        setTimeout(checkConnection, 3000);
      });
    };
    checkConnection();
  });
}

// Handle cleanup on exit
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);

// Start services sequentially
async function startServices() {
  try {
    // 0. Clean up any existing processes and ports
    await cleanupPortsAndProcesses();
    
    // 1. Start MySQL database container
    serviceLog('system', 'Starting MySQL database container...');
    await new Promise((resolve, reject) => {
      // First, ensure any existing container is stopped and removed
      exec('docker stop bluekc_mysql 2>/dev/null || true && docker rm bluekc_mysql 2>/dev/null || true', 
        { cwd: __dirname }, 
        (err) => {
          // Start new MySQL container with same configuration as docker-compose
          const dockerArgs = [
            'run', '-d',
            '--name', 'bluekc_mysql',
            '-p', '3306:3306',
            '-e', `MYSQL_ROOT_PASSWORD=${process.env.DATABASE_ROOT_PASSWORD || 'DefaultRootPassword123!'}`,
            '-e', 'MYSQL_DATABASE=bluekc_demo',
            '-e', 'MYSQL_USER=bluekc_user',
            '-e', `MYSQL_PASSWORD=${process.env.DATABASE_PASSWORD || 'DefaultUserPassword123!'}`,
            '-v', 'bluekc_mysql_data:/var/lib/mysql',
            '-v', `${__dirname}/database/init-scripts:/docker-entrypoint-initdb.d`,
            'mysql:8.0.43',
            '--pid-file=/tmp/mysql.pid',
            '--skip-host-cache',
            '--skip-name-resolve',
            '--innodb-buffer-pool-size=128M',
            '--innodb-log-file-size=32M',
            '--max-connections=200',
            '--sql-mode=STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO'
          ];
          
          const docker = spawn('docker', dockerArgs, { 
            cwd: __dirname,
            stdio: 'pipe' 
          });
          
          docker.stdout.on('data', (data) => {
            serviceLog('docker', data.toString().trim());
          });
          
          docker.stderr.on('data', (data) => {
            serviceLog('docker', data.toString().trim());
          });
          
          docker.on('close', (code) => {
            if (code === 0) {
              serviceLog('system', 'MySQL container started successfully');
              resolve();
            } else {
              reject(new Error(`Docker failed with code ${code}`));
            }
          });
        }
      );
    });

    // Start streaming MySQL logs immediately
    serviceLog('system', 'Starting MySQL log monitoring...');
    setTimeout(() => streamMySQLLogs(), 2000);

    // Wait for MySQL to initialize
    serviceLog('system', 'Waiting for MySQL initialization...');
    await new Promise(resolve => setTimeout(resolve, 10000));  // Reduced wait for initial database setup

    // 2. Install frontend dependencies if needed
    const fs = require('fs');
    if (!fs.existsSync('./frontend/node_modules')) {
      serviceLog('system', 'Installing frontend dependencies...');
      await new Promise((resolve, reject) => {
        const npm = spawn('npm', ['install'], { 
          cwd: path.join(__dirname, 'frontend'),
          stdio: 'pipe' 
        });
        
        npm.stdout.on('data', (data) => {
          serviceLog('npm', data.toString().trim());
        });
        
        npm.stderr.on('data', (data) => {
          serviceLog('npm', data.toString().trim());
        });
        
        npm.on('close', (code) => {
          if (code === 0) {
            serviceLog('system', 'Frontend dependencies installed successfully');
            resolve();
          } else {
            reject(new Error(`npm install failed with code ${code}`));
          }
        });
      });
    }

    // 3. Start backend
    serviceLog('system', 'Starting .NET Backend API...');
    const backend = spawn('dotnet', ['run'], { 
      cwd: path.join(__dirname, 'backend', 'BlueKC.API'),
      stdio: 'pipe'
    });
    processes.push(backend);

    backend.stdout.on('data', (data) => {
      const output = data.toString().trim();
      serviceLog('backend', output);
      
      if (output.includes('Now listening on:') || output.includes('Application started')) {
        serviceLog('system', 'Backend API is now listening for requests');
      }
    });

    backend.stderr.on('data', (data) => {
      serviceLog('backend', data.toString().trim());
    });

    // Wait for backend to start
    serviceLog('system', 'Waiting for backend to initialize...');
    await new Promise(resolve => setTimeout(resolve, 8000));

    // 4. Start frontend
    serviceLog('system', 'Starting React Frontend...');
    const frontend = spawn('npm', ['run', 'dev'], { 
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'pipe'
    });
    processes.push(frontend);

    frontend.stdout.on('data', (data) => {
      const output = data.toString().trim();
      serviceLog('frontend', output);
      
      if (output.includes('Local:')) {
        serviceLog('system', 'Frontend development server is ready');
        setTimeout(displayStartupInfo, 2000);
      }
    });

    frontend.stderr.on('data', (data) => {
      serviceLog('frontend', data.toString().trim());
    });

  } catch (error) {
    serviceLog('system', `Startup failed: ${error.message}`);
    cleanup();
  }
}

function displayStartupInfo() {
  serviceLog('system', 'All services started successfully!');
  
  console.log('\n🚀 BlueKC Healthcare Demo Portal is ready!');
  console.log('======================================');
  console.log('🌐 Application URLs:');
  console.log('   • Frontend:          http://localhost:3000');
  console.log('   • Backend API:       http://localhost:5000');
  console.log('   • API Documentation: http://localhost:5000/swagger');
  console.log('   • MySQL Database:    localhost:3306');
  console.log('');
  console.log('👥 Demo Accounts:');
  console.log('   • Member:            john.doe@email.com / Password123!');
  console.log('   • Provider:          jane.smith@email.com / Password123!');
  console.log('');
  console.log('📋 System Logs:');
  console.log('   All service logs are displayed above with timestamps');
  console.log('   MySQL logs are streaming in real-time');
  console.log('');
  console.log('✨ All services are now running with detailed logging!');
  console.log('📱 Open your browser to http://localhost:3000 to access the portal');
  console.log('');
  console.log('Press Ctrl+C to stop all services');
  console.log('\n======================================');
  console.log('📊 Continuing to stream service logs...');
  console.log('======================================\n');
}

startServices();
