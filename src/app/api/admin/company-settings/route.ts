import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';
import * as fs from 'fs';
import * as path from 'path';

// GET - Fetch company settings
export async function GET() {
  try {
    const settings: any = await query(
      'SELECT * FROM company_settings WHERE id = 1 LIMIT 1'
    );

    if (settings && settings.length > 0) {
      return NextResponse.json({
        success: true,
        data: settings[0]
      });
    } else {
      // Return default settings if none exist
      return NextResponse.json({
        success: true,
        data: {
          id: 1,
          company_name: '',
          logo_url: null,
          primary_color: '#3B82F6',
          secondary_color: '#1F2937'
        }
      });
    }
  } catch (error: any) {
    console.error('Error fetching company settings:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST - Update company settings
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const logo = formData.get('logo') as File | null;
    const companyName = formData.get('companyName') as string;
    const primaryColor = formData.get('primaryColor') as string;
    const secondaryColor = formData.get('secondaryColor') as string;

    let logoUrl = null;

    // Handle logo upload
    if (logo && logo.size > 0) {
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'logo');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const fileExtension = logo.name.split('.').pop();
      const fileName = `company-logo.${fileExtension}`;
      const filePath = path.join(uploadsDir, fileName);

      // Save file
      const bytes = await logo.arrayBuffer();
      const buffer = Buffer.from(bytes);
      fs.writeFileSync(filePath, buffer);

      logoUrl = `/uploads/logo/${fileName}`;
    }

    // Update or insert company settings
    if (logoUrl) {
      await query(
        `INSERT INTO company_settings (id, company_name, logo_url, primary_color, secondary_color, updated_at)
         VALUES (1, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           company_name = VALUES(company_name),
           logo_url = VALUES(logo_url),
           primary_color = VALUES(primary_color),
           secondary_color = VALUES(secondary_color),
           updated_at = NOW()`,
        [companyName || '', logoUrl, primaryColor || '#3B82F6', secondaryColor || '#1F2937']
      );
    } else {
      await query(
        `INSERT INTO company_settings (id, company_name, primary_color, secondary_color, updated_at)
         VALUES (1, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           company_name = VALUES(company_name),
           primary_color = VALUES(primary_color),
           secondary_color = VALUES(secondary_color),
           updated_at = NOW()`,
        [companyName || '', primaryColor || '#3B82F6', secondaryColor || '#1F2937']
      );
    }

    // Fetch updated settings
    const updatedSettings: any = await query(
      'SELECT * FROM company_settings WHERE id = 1 LIMIT 1'
    );

    return NextResponse.json({
      success: true,
      message: 'Company settings updated successfully',
      data: updatedSettings[0]
    });
  } catch (error: any) {
    console.error('Error updating company settings:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
