import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, clientName, localPath } = body;

    if (!clientId || !clientName || !localPath) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: clientId, clientName, localPath'
      }, { status: 400 });
    }

    // Check if client already exists
    const existing: any[] = await query(
      `SELECT * FROM backup_clients WHERE client_id = ?`,
      [clientId]
    );

    if (existing.length > 0) {
      // Update existing client
      await query(
        `UPDATE backup_clients 
         SET name = ?, backup_folder = ?, is_active = 1, updated_at = NOW()
         WHERE client_id = ?`,
        [clientName, localPath, clientId]
      );
    } else {
      // Create new client
      await query(
        `INSERT INTO backup_clients (client_id, name, backup_folder, is_active)
         VALUES (?, ?, ?, 1)`,
        [clientId, clientName, localPath]
      );
    }

    // Get the updated/created client
    const client: any[] = await query(
      `SELECT * FROM backup_clients WHERE client_id = ?`,
      [clientId]
    );

    return NextResponse.json({
      success: true,
      message: 'Sync client registered successfully',
      data: {
        clientId: client[0].client_id,
        name: client[0].name,
        localPath: client[0].backup_folder,
        isActive: client[0].is_active
      }
    });

  } catch (error: any) {
    console.error('Error registering sync client:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to register sync client'
    }, { status: 500 });
  }
}
