import { NextRequest, NextResponse } from 'next/server';
import { stopAutomaticBackup, getBackupSchedulerStatus } from '@/lib/backupScheduler';

export async function POST(request: NextRequest) {
  try {
    // Check if running
    const status = getBackupSchedulerStatus();
    if (!status.isRunning) {
      return NextResponse.json({
        success: false,
        message: 'Automatic backup is not running'
      }, { status: 400 });
    }

    // Stop automatic backup
    const stopped = await stopAutomaticBackup();

    if (stopped) {
      return NextResponse.json({
        success: true,
        message: 'Automatic backup stopped',
        data: {
          isRunning: false
        }
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to stop automatic backup'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Error stopping automatic backup:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to stop automatic backup'
    }, { status: 500 });
  }
}
