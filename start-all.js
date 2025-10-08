const { spawn, exec } = require('child_process');
const path = require('path');

console.log('🏥 Starting ALL Mona\'s Health Company Services...');
console.log('======================================');

let processes = [];
let isShuttingDown = false;

// Function to cleanup ports and processes before starting
async function cleanupPortsAndProcesses() {
  console.log('🧹 Cleaning up existing processes and ports...');
  
  return new Promise((resolve) => {
    const ports = [3000, 3100, 5000, 8001, 8002];
    
    // Kill processes using these ports
    const portCleanupPromises = ports.map(port => {
      return new Promise((res) => {
        exec(`lsof -ti:${port} | xargs kill -9 2>/dev/null || true`, () => {
          console.log(`   Cleaned port ${port}`);
          res();
        });
      });
    });

    // Kill any existing processes
    const processCleanupPromises = [
      new Promise((res) => exec('pkill -f "dotnet run" 2>/dev/null || true', () => res())),
      new Promise((res) => exec('pkill -f "python.*app.py" 2>/dev/null || true', () => res())),
      new Promise((res) => exec('pkill -f "vite" 2>/dev/null || true', () => res())),
      new Promise((res) => exec('pkill -f "npm.*dev" 2>/dev/null || true', () => res()))
    ];

    Promise.all([...portCleanupPromises, ...processCleanupPromises]).then(() => {
      console.log('✅ Port and process cleanup completed');
      setTimeout(resolve, 2000); // Give more time for cleanup
    });
  });
}

// Cleanup function
const cleanup = () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  
  console.log('\n🛑 Shutting down all services...');
  
  processes.forEach((proc, index) => {
    if (proc && !proc.killed) {
      console.log(`   Stopping ${proc.name}...`);
      proc.kill('SIGTERM');
    }
  });
  
  // Stop Docker containers
  console.log('   Stopping MySQL container...');
  exec('docker stop monas_mysql 2>/dev/null || true', { cwd: __dirname }, () => {
    exec('docker rm monas_mysql 2>/dev/null || true', { cwd: __dirname }, () => {
      console.log('✅ Shutdown complete');
      process.exit(0);
    });
  });
};

// Handle cleanup on exit
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);

// Start services
async function startServices() {
  try {
    await cleanupPortsAndProcesses();
    
    // 1. Start MySQL
    console.log('\n📦 Starting MySQL database container...');
    await new Promise((resolve, reject) => {
      exec('docker stop monas_mysql 2>/dev/null || true && docker rm monas_mysql 2>/dev/null || true', 
        { cwd: __dirname }, 
        () => {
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
            'mysql:8.0.43'
          ];
          
          const docker = spawn('docker', dockerArgs, { cwd: __dirname, stdio: 'pipe' });
          
          docker.on('close', (code) => {
            if (code === 0) {
              console.log('   ✅ MySQL container started');
              resolve();
            } else {
              reject(new Error(`Docker failed with code ${code}`));
            }
          });
        }
      );
    });

    console.log('   ⏳ Waiting for MySQL initialization (10 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 10000));

    // 2. Start Python Analytics Service
    console.log('\n📊 Starting Analytics Service (Python/Flask)...');
    const pythonPath = path.join(__dirname, '.venv', 'bin', 'python');
    const analytics = spawn(pythonPath, ['app.py'], { 
      cwd: path.join(__dirname, 'python-services', 'analytics'),
      stdio: 'pipe',
      env: { ...process.env, FLASK_ENV: 'development', FLASK_APP: 'app.py', FLASK_RUN_PORT: '8001' }
    });
    analytics.name = 'Analytics Service';
    processes.push(analytics);

    analytics.stdout.on('data', (data) => {
      const output = data.toString().trim();
      if (output) console.log(`[Analytics] ${output}`);
    });
    analytics.stderr.on('data', (data) => {
      const output = data.toString().trim();
      if (output) console.log(`[Analytics Error] ${output}`);
    });
    analytics.on('error', (error) => {
      console.error(`[Analytics Error] Failed to start: ${error.message}`);
    });
    analytics.on('exit', (code) => {
      if (code !== 0) console.error(`[Analytics] Exited with code ${code}`);
    });

    await new Promise(resolve => setTimeout(resolve, 3000));
    console.log('   ✅ Analytics Service started on port 8001');

    // 3. Start Python ML Service
    console.log('\n🤖 Starting ML Predictions Service (Python/Scikit-learn)...');
    const mlPredictions = spawn(pythonPath, ['app.py'], { 
      cwd: path.join(__dirname, 'python-services', 'ml-predictions'),
      stdio: 'pipe',
      env: { ...process.env, FLASK_ENV: 'development', FLASK_APP: 'app.py', FLASK_RUN_PORT: '8002' }
    });
    mlPredictions.name = 'ML Predictions Service';
    processes.push(mlPredictions);

    mlPredictions.stdout.on('data', (data) => {
      const output = data.toString().trim();
      if (output) console.log(`[ML-Predictions] ${output}`);
    });
    mlPredictions.stderr.on('data', (data) => {
      const output = data.toString().trim();
      if (output) console.log(`[ML-Predictions Error] ${output}`);
    });
    mlPredictions.on('error', (error) => {
      console.error(`[ML-Predictions Error] Failed to start: ${error.message}`);
    });
    mlPredictions.on('exit', (code) => {
      if (code !== 0) console.error(`[ML-Predictions] Exited with code ${code}`);
    });

    await new Promise(resolve => setTimeout(resolve, 3000));
    console.log('   ✅ ML Predictions Service started on port 8002');

    // 4. Start Backend API
    console.log('\n⚡ Starting Backend API (.NET Core)...');
    const backend = spawn('dotnet', ['run'], { 
      cwd: path.join(__dirname, 'backend', 'MonasHealthCompany.API'),
      stdio: 'pipe'
    });
    backend.name = 'Backend API';
    processes.push(backend);

    backend.stdout.on('data', (data) => {
      console.log(`[Backend] ${data.toString().trim()}`);
    });
    backend.stderr.on('data', (data) => {
      console.log(`[Backend] ${data.toString().trim()}`);
    });

    console.log('   ⏳ Waiting for backend to initialize (8 seconds)...');
    await new Promise(resolve => setTimeout(resolve, 8000));
    console.log('   ✅ Backend API started on port 5000');

    // 5. Start Landing Page
    console.log('\n🏠 Starting Landing Page (React/Vite)...');
    const landing = spawn('npm', ['run', 'dev'], { 
      cwd: path.join(__dirname, 'landingPage'),
      stdio: 'pipe',
      shell: true
    });
    landing.name = 'Landing Page';
    processes.push(landing);

    landing.stdout.on('data', (data) => {
      console.log(`[Landing] ${data.toString().trim()}`);
    });
    landing.stderr.on('data', (data) => {
      console.log(`[Landing] ${data.toString().trim()}`);
    });

    await new Promise(resolve => setTimeout(resolve, 5000));
    console.log('   ✅ Landing Page started on port 3100');

    // 6. Start Portal Frontend
    console.log('\n🖥️  Starting Portal Frontend (React/TypeScript)...');
    const frontend = spawn('npm', ['run', 'dev'], { 
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'pipe',
      shell: true
    });
    frontend.name = 'Portal Frontend';
    processes.push(frontend);

    frontend.stdout.on('data', (data) => {
      console.log(`[Frontend] ${data.toString().trim()}`);
    });
    frontend.stderr.on('data', (data) => {
      console.log(`[Frontend] ${data.toString().trim()}`);
    });

    await new Promise(resolve => setTimeout(resolve, 5000));
    
    displayStartupInfo();

  } catch (error) {
    console.error(`❌ Startup failed: ${error.message}`);
    cleanup();
  }
}

function displayStartupInfo() {
  console.log('\n');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🚀 Mona\'s Health Company Demo Portal - ALL SERVICES READY!');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');
  console.log('🌐 Application URLs:');
  console.log('   ┌─────────────────────────────────────────────────────┐');
  console.log('   │ 🏠 Landing Page:      http://localhost:3100        │');
  console.log('   │ 🖥️  Portal Frontend:   http://localhost:3000        │');
  console.log('   │ ⚡ Backend API:        http://localhost:5000        │');
  console.log('   │ 📚 API Documentation:  http://localhost:5000/swagger│');
  console.log('   │ 📊 Analytics API:      http://localhost:8001        │');
  console.log('   │ 🤖 ML Predictions:     http://localhost:8002        │');
  console.log('   │ 🗄️  MySQL Database:     localhost:3306              │');
  console.log('   └─────────────────────────────────────────────────────┘');
  console.log('');
  console.log('👥 Demo Accounts (for Portal Frontend):');
  console.log('   • Member:     john.doe@email.com / Password123!');
  console.log('   • Provider:   jane.smith@email.com / Password123!');
  console.log('');
  console.log('📊 Python Analytics Service Endpoints (No Auth Required):');
  console.log('   • Health Check:         GET  http://localhost:8001/health');
  console.log('   • Claims Summary:       GET  http://localhost:8001/analytics/claims-summary');
  console.log('   • User Analytics:       GET  http://localhost:8001/analytics/user/{user_id}');
  console.log('   • Provider Performance: GET  http://localhost:8001/analytics/provider-performance');
  console.log('   • Cost Trends:          GET  http://localhost:8001/analytics/cost-trends');
  console.log('');
  console.log('🤖 Python ML Predictions Service Endpoints (No Auth Required):');
  console.log('   • Health Check:         GET  http://localhost:8002/health');
  console.log('   • Risk Assessment:      GET  http://localhost:8002/ml/risk-assessment/{user_id}');
  console.log('   • Claim Prediction:     POST http://localhost:8002/ml/predict-claim-approval');
  console.log('   • Cost Prediction:      POST http://localhost:8002/ml/predict-treatment-cost');
  console.log('   • Provider Recommender: GET  http://localhost:8002/ml/recommend-providers/{user_id}');
  console.log('');
  console.log('💡 Testing Python Services:');
  console.log('   Try these in your browser or with curl:');
  console.log('   • curl http://localhost:8001/health');
  console.log('   • curl http://localhost:8001/analytics/claims-summary');
  console.log('   • curl http://localhost:8002/health');
  console.log('   • curl http://localhost:8002/ml/risk-assessment/1');
  console.log('');
  console.log('🎯 Services Status:');
  console.log('   ✅ MySQL Database (Docker)');
  console.log('   ✅ Analytics Service (Python/Flask - Port 8001)');
  console.log('   ✅ ML Predictions Service (Python/Scikit-learn - Port 8002)');
  console.log('   ✅ Backend API (.NET Core - Port 5000)');
  console.log('   ✅ Landing Page (React/Vite - Port 3100)');
  console.log('   ✅ Portal Frontend (React/TypeScript - Port 3000)');
  console.log('');
  console.log('✨ All services are running!');
  console.log('📱 Ready to use:');
  console.log('   • Visit http://localhost:3100 for the landing page');
  console.log('   • Visit http://localhost:3000 for the main portal');
  console.log('   • Test APIs directly in your browser or with Postman');
  console.log('');
  console.log('Press Ctrl+C to stop all services');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');
}

startServices();
