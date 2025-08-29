import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export async function GET() {
  try {
    // Test with fresh Prisma client
    const prisma = new PrismaClient({
      log: ['error', 'warn'],
      errorFormat: 'pretty',
    });

    // Test basic connection
    await prisma.$connect();
    console.log('✅ Fresh Prisma connection established');
    
    // Test user query
    const userCount = await prisma.user.count();
    console.log(`✅ User count: ${userCount}`);
    
    // Test specific user lookup
    const user = await prisma.user.findUnique({
      where: { email: 'misoniahubert@gmail.com' },
      select: { id: true, email: true, firstName: true }
    });

    await prisma.$disconnect();
    
    return NextResponse.json({
      success: true,
      data: {
        userCount,
        testUser: user,
        message: 'Fresh Prisma client works in API route'
      }
    });
    
  } catch (error) {
    console.error('❌ Fresh Prisma client error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      details: error instanceof Error ? error.stack : null
    }, { status: 500 });
  }
}