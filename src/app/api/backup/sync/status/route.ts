import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId');

    if (!clientId) {
      // Return general sync status - get the latest registered client
      let clients: any[] = [];
      
      try {
        clients = await query(
          `SELECT * FROM backup_clients WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1`
        );
      } catch (dbError: any) {
        console.error('Database query error:', dbError);
        // Return default status if table doesn't exist or query fails
        return NextResponse.json({
          success: true,
          data: {
            isInstalled: false,
            isRunning: false,
            version: '1.0.0',
            lastSync: null,
            localPath: null,
            clientName: null
          }
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          isInstalled: clients.length > 0,
          isRunning: clients.length > 0 && clients[0].last_sync !== null,
          version: '1.0.0',
          lastSync: clients[0]?.last_sync || null,
          localPath: clients[0]?.backup_folder || null,
          clientName: clients[0]?.name || null
        }
      });
    }

    // Return specific client status
    const client: any[] = await query(
      `SELECT * FROM backup_clients WHERE client_id = ?`,
      [clientId]
    );

    if (client.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          isInstalled: false,
          isRunning: false,
          version: null,
          lastSync: null,
          localPath: null
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        isInstalled: true,
        isRunning: client[0].is_active,
        version: '1.0.0',
        lastSync: client[0].last_sync,
        localPath: client[0].backup_folder,
        clientName: client[0].name
      }
    });

  } catch (error: any) {
    console.error('Error fetching sync status:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch sync status'
    }, { status: 500 });
  }
}
