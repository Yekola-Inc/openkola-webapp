import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/client";

// GET - Fetch all public published courses for AI context selection
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search') || '';
    const language = searchParams.get('language') || '';
    const level = searchParams.get('level') || '';

    const whereClause: any = {
      status: "PUBLISHED",
      isPublic: true
    };

    // Add search filters
    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
        { languageTaught: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (language) {
      whereClause.languageTaught = { contains: language, mode: 'insensitive' };
    }

    if (level) {
      whereClause.level = level;
    }

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where: whereClause,
        include: {
          creator: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            }
          },
          _count: {
            select: {
              enrollments: true,
              reviews: true,
              modules: true
            }
          }
        },
        orderBy: [
          { enrollmentsCount: 'desc' },
          { rating: 'desc' },
          { createdAt: 'desc' }
        ],
        take: limit,
        skip: offset
      }),
      prisma.course.count({ where: whereClause })
    ]);

    // Transform JSON fields
    const transformedCourses = courses.map(course => ({
      ...course,
      tags: course.tags 
        ? (typeof course.tags === 'string' ? JSON.parse(course.tags) : course.tags)
        : [],
      previewLessons: course.previewLessons
        ? (typeof course.previewLessons === 'string' ? JSON.parse(course.previewLessons) : course.previewLessons)
        : []
    }));

    return NextResponse.json({
      courses: transformedCourses,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });

  } catch (error: any) {
    console.error("Error fetching public courses:", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}