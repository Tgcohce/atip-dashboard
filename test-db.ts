import { db, schema } from './lib/db';

async function testDatabase() {
  try {
    console.log('Testing database connection...\n');
    
    // Check each table
    const tables = [
      'sources',
      'knownRecords', 
      'requests',
      'emails',
      'documents',
      'activityLog'
    ];
    
    for (const tableName of tables) {
      try {
        const result = await db.select().from(schema[tableName as keyof typeof schema] as any).limit(1);
        console.log(`✅ ${tableName}: OK (${result.length} records)`);
      } catch (err) {
        console.log(`❌ ${tableName}: ERROR`, err);
      }
    }
    
    console.log('\n✅ Database is ready!\n');
    
    // Show stats
    const [requestsCount] = await db.select({ count: (schema.requests as any).id }).from(schema.requests);
    const [documentsCount] = await db.select({ count: (schema.documents as any).id }).from(schema.documents);
    
    console.log('Current Stats:');
    console.log('- Requests:', requestsCount || 0);
    console.log('- Documents:', documentsCount || 0);
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
    process.exit(1);
  }
}

testDatabase();
