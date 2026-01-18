import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { emailDomain, webhookSecret, requesterName, requesterEmail } = await request.json();
    
    // Validate required fields
    if (!emailDomain || !webhookSecret || !requesterName || !requesterEmail) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }
    
    console.log('[API] Saving configuration...');
    
    // Read current .env file
    const envPath = path.join(process.cwd(), '.env');
    let envContent = '';
    
    try {
      envContent = await fs.readFile(envPath, 'utf-8');
    } catch (err) {
      // File doesn't exist, use template
      const templatePath = path.join(process.cwd(), '.env.example');
      try {
        envContent = await fs.readFile(templatePath, 'utf-8');
      } catch {
        envContent = '';
      }
    }
    
    // Update or add configuration values
    const updates = {
      EMAIL_DOMAIN: emailDomain,
      EMAIL_WEBHOOK_SECRET: webhookSecret,
      REQUESTER_NAME: requesterName,
      REQUESTER_EMAIL: requesterEmail,
    };
    
    for (const [key, value] of Object.entries(updates)) {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(envContent)) {
        envContent = envContent.replace(regex, `${key}=${value}`);
      } else {
        envContent += `\n${key}=${value}`;
      }
    }
    
    // Write updated .env file
    await fs.writeFile(envPath, envContent.trim() + '\n');
    
    console.log('[API] Configuration saved');
    
    return NextResponse.json({
      success: true,
      message: 'Configuration saved. Please restart the server for changes to take effect.',
    });
  } catch (error) {
    console.error('[API] Setup error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
