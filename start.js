const { spawn, exec } = require('child_process');
const path = require('path');

console.log('🏥 Starting Mona\'s Health Company Demo Portal...');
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
    // Try both possible container names
    const containerNames = ['monas_mysql', 'monas_health_mysql'];
    let containerFound = false;
    
    const tryStreamLogs = (index) => {
        if (index >= containerNames.length) {
            if (!containerFound) {
                serviceLog('system', 'No MySQL container found for log streaming');
            }
            return;
        }
        
        const containerName = containerNames[index];
        const mysqlLogs = spawn('docker', ['logs', '-f', containerName], {
            stdio: 'pipe'
        });
        
        mysqlLogs.on('error', (error) => {
            // Container doesn't exist, try next one
            tryStreamLogs(index + 1);
        });
        
        mysqlLogs.stdout.on('data', (data) => {
            containerFound = true;
            const output = data.toString().trim();
            if (output) {
                serviceLog('mysql', output, true);
            }
        });
        
        mysqlLogs.stderr.on('data', (data) => {
            containerFound = true;
            const output = data.toString().trim();
            if (output) {
                serviceLog('mysql', output, true);
            }
        });
        
        processes.push(mysqlLogs);
    };
    
    tryStreamLogs(0);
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
  exec('docker stop monas_mysql monas_health_mysql 2>/dev/null || true', { cwd: __dirname }, (err) => {
    exec('docker rm monas_mysql monas_health_mysql 2>/dev/null || true', { cwd: __dirname }, (err) => {
      if (err) {
        serviceLog('system', 'Note: MySQL container may not have been running');
      } else {
        serviceLog('system', 'MySQL container stopped and removed');
      }
      serviceLog('system', 'Mona\'s Health Company Demo Portal shutdown complete');
      process.exit(0);
    });
  });
};

// Function to check if MySQL database is ready
async function checkMySQLReady() {
  return new Promise((resolve) => {
    const containerNames = ['monas_mysql', 'monas_health_mysql'];
    
    const checkConnection = (index = 0) => {
      if (index >= containerNames.length) {
        serviceLog('system', 'No MySQL container found for connection check');
        resolve();
        return;
      }
      
      const containerName = containerNames[index];
      const mysql = spawn('docker', ['exec', containerName, 'mysqladmin', '-u', 'root', '-pMonasHealth_Root_2024!', 'ping'], {
        stdio: 'pipe'
      });
      
      mysql.on('close', (code) => {
        if (code === 0) {
          serviceLog('system', `MySQL database (${containerName}) is ready and responding!`);
          resolve();
        } else {
          // Try next container
          checkConnection(index + 1);
        }
      });
      
      mysql.on('error', () => {
        // Try next container
        checkConnection(index + 1);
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
    serviceLog('system', 'Checking MySQL database container...');
    await new Promise((resolve, reject) => {
      // Check if container exists
      exec('docker ps -a --filter name=monas_mysql --format "{{.Names}}"', { cwd: __dirname }, (err, stdout) => {
        const containerExists = stdout.trim() === 'monas_mysql';
        
        if (containerExists) {
          // Check if container is running
          exec('docker ps --filter name=monas_mysql --format "{{.Names}}"', { cwd: __dirname }, (err, stdout) => {
            const containerRunning = stdout.trim() === 'monas_mysql';
            
            if (containerRunning) {
              serviceLog('system', 'MySQL container is already running, reusing it...');
              resolve();
            } else {
              serviceLog('system', 'Starting existing MySQL container...');
              const dockerStart = spawn('docker', ['start', 'monas_mysql'], { 
                cwd: __dirname,
                stdio: 'pipe' 
              });
              
              dockerStart.stdout.on('data', (data) => {
                serviceLog('docker', data.toString().trim());
              });
              
              dockerStart.stderr.on('data', (data) => {
                serviceLog('docker', data.toString().trim());
              });
              
              dockerStart.on('close', (code) => {
                if (code === 0) {
                  serviceLog('system', 'MySQL container started successfully');
                  resolve();
                } else {
                  reject(new Error(`Docker start failed with code ${code}`));
                }
              });
            }
          });
        } else {
          // Container doesn't exist, create new one
          serviceLog('system', 'Creating new MySQL container...');
          // First, ensure any existing container is stopped and removed
          exec('docker stop monas_mysql 2>/dev/null || true && docker rm monas_mysql 2>/dev/null || true', 
            { cwd: __dirname }, 
            (err) => {
              // Start new MySQL container with same configuration as docker-compose
              const dockerArgs = [
                'run', '-d',
                '--name', 'monas_mysql',
                '-p', '3306:3306',
                '-e', 'MYSQL_ROOT_PASSWORD=MonasHealth_Root_2024!',
                '-e', 'MYSQL_DATABASE=monas_health_demo',
                '-e', 'MYSQL_USER=monas_health_user',
                '-e', 'MYSQL_PASSWORD=MonasHealth_User_2024!',
                '-v', 'monas_mysql_data:/var/lib/mysql',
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
                  serviceLog('system', 'MySQL container created and started successfully');
                  resolve();
                } else {
                  reject(new Error(`Docker failed with code ${code}`));
                }
              });
            }
          );
        }
      });
    });

    // Start streaming MySQL logs immediately
    serviceLog('system', 'Starting MySQL log monitoring...');
    setTimeout(() => streamMySQLLogs(), 2000);

    // Wait for MySQL to initialize and be ready for connections
    serviceLog('system', 'Waiting for MySQL initialization...');
    await new Promise(resolve => setTimeout(resolve, 15000));  // Wait for MySQL to fully initialize
    
    // Check if MySQL is actually ready before proceeding
    await checkMySQLReady();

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
      cwd: path.join(__dirname, 'backend', 'MonasHealthCompany.API'),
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
  
  console.log('\n🚀 Mona\'s Health Company Demo Portal is ready!');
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
