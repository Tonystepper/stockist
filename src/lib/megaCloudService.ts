import { Storage } from 'megajs';
import * as fs from 'fs';
import * as path from 'path';

export class MegaCloudService {
  private storage: any = null;
  private config: {
    email: string;
    password: string;
    folderPath: string;
  } | null = null;

  /**
   * Initialize MEGA storage with credentials
   */
  async connect(email: string, password: string, folderPath: string = '/B2B_Backups'): Promise<boolean> {
    try {
      this.config = { email, password, folderPath };
      
      console.log('🔄 Connecting to MEGA cloud storage...');
      
      // Create new MEGA storage instance
      this.storage = await new Storage({
        email,
        password,
        autoload: true
      }).ready;

      // Wait a bit for storage to fully initialize
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('✅ Successfully connected to MEGA cloud storage');
      console.log(`📂 Account: ${email}`);
      console.log(`📁 Target folder: ${folderPath}`);
      
      return true;
    } catch (error: any) {
      console.error('❌ Failed to connect to MEGA:', error);
      
      // Provide clearer error messages
      if (error.message && error.message.includes('ENOENT')) {
        throw new Error('Invalid MEGA credentials. Please check your email and password.');
      } else if (error.message && error.message.includes('Wrong password')) {
        throw new Error('Wrong MEGA password. Please verify your password.');
      } else {
        throw new Error(`MEGA connection failed: ${error.message || 'Unknown error'}`);
      }
    }
  }

  /**
   * Test connection to MEGA
   */
  async testConnection(email: string, password: string): Promise<{ success: boolean; message: string; accountInfo?: any }> {
    try {
      const storage = await new Storage({
        email,
        password,
        autoload: true
      }).ready;

      const accountInfo = {
        email: storage.email || email,
        used: storage.mounts[0]?.usedStorage || 0,
        total: storage.mounts[0]?.totalStorage || 0
      };

      return {
        success: true,
        message: 'Successfully connected to MEGA',
        accountInfo
      };
    } catch (error: any) {
      console.error('MEGA connection error:', error);
      
      // Handle specific error codes
      let errorMessage = 'Connection failed';
      if (error.message && error.message.includes('ENOENT')) {
        errorMessage = 'Invalid email or password. Please check your MEGA credentials and try again.';
      } else if (error.message && error.message.includes('Wrong password')) {
        errorMessage = 'Wrong password. Please check your MEGA password and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  /**
   * Upload a backup file to MEGA
   */
  async uploadBackup(localFilePath: string, remoteFileName?: string): Promise<{ success: boolean; url?: string; size?: number; error?: string }> {
    try {
      if (!this.storage || !this.config) {
        throw new Error('MEGA storage not initialized. Call connect() first.');
      }

      // Check if file exists
      if (!fs.existsSync(localFilePath)) {
        throw new Error(`File not found: ${localFilePath}`);
      }

      // Get file stats
      const stats = fs.statSync(localFilePath);
      const fileSize = stats.size;

      // Read file buffer
      const fileBuffer = fs.readFileSync(localFilePath);

      // Use provided remote filename or extract from local path
      const fileName = remoteFileName || path.basename(localFilePath);

      console.log(`📤 Uploading ${fileName} (${this.formatBytes(fileSize)}) to MEGA...`);
      console.log(`📂 Target folder path: ${this.config.folderPath}`);

      // Find or create the backup folder
      const backupFolder = await this.ensureFolder(this.config.folderPath);
      console.log(`📁 Backup folder ready, starting upload...`);

      // Upload file
      const uploadedFile = await backupFolder.upload({
        name: fileName,
        size: fileSize
      }, fileBuffer).complete;

      console.log(`✅ Successfully uploaded ${fileName} to MEGA`);
      console.log(`📍 Location: ${this.config.folderPath}/${fileName}`);

      return {
        success: true,
        url: uploadedFile.link || '',
        size: fileSize
      };
    } catch (error: any) {
      console.error('❌ Failed to upload to MEGA:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Ensure folder exists in MEGA, create if not
   */
  private async ensureFolder(folderPath: string): Promise<any> {
    try {
      // Make sure storage is loaded
      if (!this.storage || !this.storage.root) {
        throw new Error('MEGA storage not properly initialized');
      }

      const root = this.storage.root;
      
      // Clean and split the path
      const cleanPath = folderPath.trim().replace(/^\/+|\/+$/g, ''); // Remove leading/trailing slashes
      
      // If path is empty or just "/", return root
      if (!cleanPath) {
        console.log('📁 Using MEGA root folder');
        return root;
      }

      const pathParts = cleanPath.split('/').filter(p => p.trim());
      console.log(`📁 Ensuring folder path: /${pathParts.join('/')}`);

      let currentFolder = root;

      for (const part of pathParts) {
        let found = false;
        
        // Load children if not already loaded
        if (!currentFolder.children || currentFolder.children.length === 0) {
          console.log(`🔄 Loading folder contents...`);
          await new Promise(resolve => setTimeout(resolve, 500)); // Wait for MEGA to sync
        }
        
        // Check if folder exists
        if (currentFolder.children) {
          for (const child of currentFolder.children) {
            if (child.name === part && child.directory) {
              console.log(`✓ Found existing folder: ${part}`);
              currentFolder = child;
              found = true;
              break;
            }
          }
        }

        // Create folder if not found
        if (!found) {
          console.log(`📁 Creating new folder: ${part}`);
          try {
            currentFolder = await currentFolder.mkdir(part);
            console.log(`✅ Folder created: ${part}`);
          } catch (mkdirError: any) {
            console.error(`❌ Failed to create folder ${part}:`, mkdirError.message);
            throw mkdirError;
          }
        }
      }

      console.log(`✅ Folder path ready: /${pathParts.join('/')}`);
      return currentFolder;
    } catch (error: any) {
      console.error('❌ Error ensuring folder:', error);
      throw new Error(`Failed to ensure folder: ${error.message}`);
    }
  }

  /**
   * List files in MEGA backup folder
   */
  async listBackups(): Promise<{ name: string; size: number; created: Date }[]> {
    try {
      if (!this.storage || !this.config) {
        throw new Error('MEGA storage not initialized');
      }

      const backupFolder = await this.ensureFolder(this.config.folderPath);
      const files: any[] = [];

      for (const child of backupFolder.children) {
        if (!child.directory) {
          files.push({
            name: child.name,
            size: child.size || 0,
            created: new Date(child.timestamp * 1000)
          });
        }
      }

      return files.sort((a, b) => b.created.getTime() - a.created.getTime());
    } catch (error: any) {
      console.error('❌ Failed to list backups from MEGA:', error.message);
      return [];
    }
  }

  /**
   * Download a backup from MEGA
   */
  async downloadBackup(fileName: string, localPath: string): Promise<boolean> {
    try {
      if (!this.storage || !this.config) {
        throw new Error('MEGA storage not initialized');
      }

      const backupFolder = await this.ensureFolder(this.config.folderPath);
      
      // Find the file
      let fileToDownload = null;
      for (const child of backupFolder.children) {
        if (child.name === fileName && !child.directory) {
          fileToDownload = child;
          break;
        }
      }

      if (!fileToDownload) {
        throw new Error(`File not found: ${fileName}`);
      }

      console.log(`📥 Downloading ${fileName} from MEGA...`);

      // Download file
      const buffer = await fileToDownload.downloadBuffer();

      // Write to local file
      fs.writeFileSync(localPath, buffer);

      console.log(`✅ Successfully downloaded ${fileName}`);
      return true;
    } catch (error: any) {
      console.error('❌ Failed to download from MEGA:', error.message);
      return false;
    }
  }

  /**
   * Delete old backups, keeping only the specified number
   */
  async cleanupOldBackups(keepCount: number = 10): Promise<number> {
    try {
      if (!this.storage || !this.config) {
        throw new Error('MEGA storage not initialized');
      }

      const backups = await this.listBackups();
      
      if (backups.length <= keepCount) {
        return 0;
      }

      const toDelete = backups.slice(keepCount);
      let deletedCount = 0;

      const backupFolder = await this.ensureFolder(this.config.folderPath);

      for (const backup of toDelete) {
        try {
          // Find and delete the file
          for (const child of backupFolder.children) {
            if (child.name === backup.name && !child.directory) {
              await child.delete();
              deletedCount++;
              console.log(`🗑️ Deleted old backup: ${backup.name}`);
              break;
            }
          }
        } catch (error: any) {
          console.error(`❌ Failed to delete ${backup.name}:`, error.message);
        }
      }

      return deletedCount;
    } catch (error: any) {
      console.error('❌ Failed to cleanup old backups:', error.message);
      return 0;
    }
  }

  /**
   * Disconnect from MEGA
   */
  disconnect() {
    this.storage = null;
    this.config = null;
    console.log('🔌 Disconnected from MEGA');
  }

  /**
   * Format bytes to human readable string
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

// Singleton instance
let megaServiceInstance: MegaCloudService | null = null;

export function getMegaService(): MegaCloudService {
  if (!megaServiceInstance) {
    megaServiceInstance = new MegaCloudService();
  }
  return megaServiceInstance;
}
