// VS Code Lifecycle Management
// This script handles automatic server startup and shutdown

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const PID_FILE = path.join(__dirname, '.vscode', 'dev-server.pid');
const LOG_FILE = path.join(__dirname, '.vscode', 'dev-server.log');

class ServerManager {
  constructor() {
    this.projectPath = __dirname;
  }

  async startServer() {
    try {
      console.log('🚀 Starting development server...');
      
      // Check if server is already running
      if (await this.isServerRunning()) {
        console.log('⚠️  Development server is already running');
        return;
      }

      // Determine npm command based on platform
      const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

      // Start the development server
      const serverProcess = spawn(npmCmd, ['run', 'dev'], {
        cwd: this.projectPath,
        detached: false,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: process.platform === 'win32'
      });

      // Handle process startup
      serverProcess.on('spawn', () => {
        console.log(`✅ Development server started with PID: ${serverProcess.pid}`);
        // Save PID
        fs.writeFileSync(PID_FILE, serverProcess.pid.toString());
      });

      // Log output
      const logStream = fs.createWriteStream(LOG_FILE, { flags: 'w' });
      
      serverProcess.stdout.on('data', (data) => {
        const output = data.toString();
        console.log(output);
        logStream.write(`[STDOUT] ${new Date().toISOString()}: ${output}`);
      });

      serverProcess.stderr.on('data', (data) => {
        const output = data.toString();
        console.error(output);
        logStream.write(`[STDERR] ${new Date().toISOString()}: ${output}`);
      });

      serverProcess.on('error', (error) => {
        console.error('❌ Failed to start development server:', error.message);
        this.cleanup();
      });

      serverProcess.on('exit', (code) => {
        console.log(`Development server exited with code ${code}`);
        this.cleanup();
      });

      return serverProcess.pid;

    } catch (error) {
      console.error('❌ Failed to start development server:', error.message);
      throw error;
    }
  }

  async stopServer() {
    try {
      console.log('🛑 Stopping development server...');

      if (!fs.existsSync(PID_FILE)) {
        console.log('ℹ️  No PID file found, attempting to kill all dev processes');
        await this.killAllDevProcesses();
        return;
      }

      const pid = fs.readFileSync(PID_FILE, 'utf8').trim();
      
      if (process.platform === 'win32') {
        // Windows
        exec(`taskkill /F /PID ${pid}`, (error) => {
          if (error) {
            console.log('⚠️  Process may have already exited');
          } else {
            console.log(`✅ Stopped development server (PID: ${pid})`);
          }
          this.cleanup();
        });
      } else {
        // Unix-like systems
        process.kill(parseInt(pid), 'SIGTERM');
        console.log(`✅ Stopped development server (PID: ${pid})`);
        this.cleanup();
      }

    } catch (error) {
      console.error('❌ Failed to stop development server:', error.message);
      await this.killAllDevProcesses();
    }
  }

  async killAllDevProcesses() {
    if (process.platform === 'win32') {
      // Windows - kill node processes running npm dev
      exec('tasklist /FI "IMAGENAME eq node.exe" /FO CSV', (error, stdout) => {
        if (!error && stdout) {
          const lines = stdout.split('\\n');
          lines.forEach(line => {
            if (line.includes('node.exe')) {
              const pid = line.split(',')[1]?.replace(/"/g, '');
              if (pid) {
                exec(`taskkill /F /PID ${pid}`, () => {
                  console.log(`Killed process ${pid}`);
                });
              }
            }
          });
        }
      });
    } else {
      // Unix-like systems
      exec('pkill -f "npm run dev"', () => {
        console.log('Killed all npm dev processes');
      });
    }
  }

  async isServerRunning() {
    if (!fs.existsSync(PID_FILE)) {
      return false;
    }

    const pid = fs.readFileSync(PID_FILE, 'utf8').trim();
    
    try {
      // Check if process is still running
      process.kill(parseInt(pid), 0);
      return true;
    } catch (error) {
      // Process not found, clean up PID file
      this.cleanup();
      return false;
    }
  }

  cleanup() {
    try {
      if (fs.existsSync(PID_FILE)) {
        fs.unlinkSync(PID_FILE);
      }
    } catch (error) {
      console.error('Error cleaning up PID file:', error.message);
    }
  }
}

// Handle command line arguments
const action = process.argv[2];
const manager = new ServerManager();

switch (action) {
  case 'start':
    manager.startServer().catch(console.error);
    break;
  case 'stop':
    manager.stopServer().catch(console.error);
    break;
  case 'restart':
    manager.stopServer()
      .then(() => new Promise(resolve => setTimeout(resolve, 2000)))
      .then(() => manager.startServer())
      .catch(console.error);
    break;
  case 'status':
    manager.isServerRunning().then(running => {
      console.log(`Server is ${running ? 'running' : 'not running'}`);
    });
    break;
  default:
    console.log('Usage: node server-lifecycle.js [start|stop|restart|status]');
    break;
}

// Export for programmatic use
module.exports = ServerManager;