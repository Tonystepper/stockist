import { NextRequest, NextResponse } from 'next/server';
import { query, insert } from '@/lib/mysql';

// GET - Fetch current report configuration
export async function GET() {
  try {
    console.log('📋 Fetching sales report configuration');

    const configs = await query<any>(
      'SELECT * FROM sales_report_config ORDER BY created_at DESC LIMIT 1'
    );

    if (configs.length === 0) {
      // Return default configuration if none exists
      return NextResponse.json({
        id: null,
        frequency: 'weekly',
        dueDay: null,
        reminderDaysBefore: 3,
        autoReminder: true,
        requiredFields: null,
        created_at: null,
        updated_at: null
      });
    }

    const config = configs[0];
    console.log('✅ Configuration loaded:', config);

    return NextResponse.json({
      id: config.id,
      frequency: config.report_frequency,
      dueDay: config.due_day,
      reminderDaysBefore: config.reminder_days_before,
      autoReminder: config.auto_reminder,
      requiredFields: config.required_fields ? JSON.parse(config.required_fields) : null,
      created_at: config.created_at,
      updated_at: config.updated_at
    });

  } catch (error) {
    console.error('❌ Error fetching sales report config:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch configuration',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

// POST - Update report configuration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { frequency, dueDay, reminderDaysBefore, autoReminder, requiredFields, createdBy } = body;

    console.log('💾 Updating sales report configuration:', { frequency, dueDay });

    // Validate frequency
    const validFrequencies = ['daily', 'weekly', 'monthly', 'yearly'];
    if (!validFrequencies.includes(frequency)) {
      return NextResponse.json(
        { error: 'Invalid report frequency' },
        { status: 400 }
      );
    }

    // Check if config already exists
    const existingConfigs = await query<any>(
      'SELECT id FROM sales_report_config ORDER BY created_at DESC LIMIT 1'
    );

    let configId;

    if (existingConfigs.length > 0) {
      // Update existing configuration
      const existingId = existingConfigs[0].id;
      await query(
        `UPDATE sales_report_config 
         SET report_frequency = ?,
             due_day = ?,
             reminder_days_before = ?,
             auto_reminder = ?,
             required_fields = ?
         WHERE id = ?`,
        [
          frequency,
          dueDay || null,
          reminderDaysBefore !== undefined ? reminderDaysBefore : 3,
          autoReminder !== undefined ? autoReminder : true,
          requiredFields ? JSON.stringify(requiredFields) : null,
          existingId
        ]
      );
      configId = existingId;
      console.log('✅ Updated existing configuration:', existingId);
    } else {
      // Insert new configuration
      configId = await insert('sales_report_config', {
        report_frequency: frequency,
        due_day: dueDay || null,
        reminder_days_before: reminderDaysBefore !== undefined ? reminderDaysBefore : 3,
        auto_reminder: autoReminder !== undefined ? autoReminder : true,
        required_fields: requiredFields ? JSON.stringify(requiredFields) : null
      });
      console.log('✅ Created new configuration:', configId);
    }

    // Fetch the updated/created config
    const updatedConfigs = await query<any>(
      'SELECT * FROM sales_report_config WHERE id = ?',
      [configId]
    );

    const config = updatedConfigs[0];

    return NextResponse.json({
      success: true,
      id: config.id,
      frequency: config.report_frequency,
      dueDay: config.due_day,
      reminderDaysBefore: config.reminder_days_before,
      autoReminder: config.auto_reminder,
      requiredFields: config.required_fields ? JSON.parse(config.required_fields) : null,
      created_at: config.created_at,
      updated_at: config.updated_at
    });

  } catch (error) {
    console.error('❌ Error updating sales report config:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to update configuration',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
