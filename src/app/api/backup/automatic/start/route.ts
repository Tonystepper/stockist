import { NextRequest, NextResponse } from 'next/server';
import { startAutomaticBackup, getBackupSchedulerStatus } from '@/lib/backupScheduler';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { intervalMinutes = 5 } = body;

    // Check if already running
    const status = getBackupSchedulerStatus();
    if (status.isRunning) {
      return NextResponse.json({
        success: false,
        message: 'Automatic backup is already running'
      }, { status: 400 });
    }

    // Start automatic backup
    const started = await startAutomaticBackup(intervalMinutes);

    if (started) {
      return NextResponse.json({
        success: true,
        message: `Automatic backup started (every ${intervalMinutes} minutes)`,
        data: {
          isRunning: true,
          intervalMinutes
        }
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to start automatic backup'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Error starting automatic backup:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to start automatic backup'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const status = getBackupSchedulerStatus();
    
    return NextResponse.json({
      success: true,
      data: status
    });
  } catch (error: any) {
    console.error('Error getting backup scheduler status:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to get scheduler status'
    }, { status: 500 });
  }
}
