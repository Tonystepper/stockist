import { NextResponse } from 'next/server';
import { initializeBackupSystem } from '@/lib/backupInitializer';

let initialized = false;

export async function GET() {
  if (!initialized) {
    try {
      await initializeBackupSystem();
      initialized = true;
      
      return NextResponse.json({
        success: true,
        message: 'Backup system initialized'
      });
    } catch (error: any) {
      console.error('Failed to initialize backup system:', error);
      return NextResponse.json({
        success: false,
        error: error.message
      }, { status: 500 });
    }
  }
  
  return NextResponse.json({
    success: true,
    message: 'Backup system already initialized'
  });
}
