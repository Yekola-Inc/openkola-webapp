/**
 * OpenAPI 3.0 Specification for OpenKola Platform API v1
 * Complete API documentation schema for use with Scalar
 */

export function generateOpenApiSpec(baseUrl: string) {
  return {
  openapi: '3.0.3',
  info: {
    title: 'OpenKola Platform API',
    description: `
# OpenKola Platform API

RESTful API for the OpenKola learning platform - a comprehensive platform for African language learning and cultural exchange.

## Features
- **<i class='bx bx-shield-check'></i> Authentication** - JWT-based authentication with OTP verification
- **<i class='bx bx-book'></i> Course Management** - Create, manage, and deliver interactive courses
- **<i class='bx bx-graduation'></i> Learning Progress** - Track student progress and achievements
- **<i class='bx bx-line-chart'></i> Analytics** - Comprehensive analytics for creators and learners
- **<i class='bx bx-brain'></i> AI Integration** - AI-powered tutoring and content recommendations
- **<i class='bx bx-bell'></i> Real-time Features** - Live notifications and updates

## Base URL
\`${baseUrl}/api/v1\`

## Authentication
Most endpoints require authentication via JWT token in cookies or Authorization header:
\`Authorization: Bearer <your-jwt-token>\`
    `,
    version: '1.0.0',
    contact: {
      name: 'OpenKola API Support',
      email: 'api@openkola.com',
      url: 'https://github.com/openkola/platform'
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  servers: [
    {
      url: `${baseUrl}/api/v1`,
      description: 'API Server'
    }
  ],
  tags: [
    {
      name: 'Authentication',
      description: 'User authentication and account management'
    },
    {
      name: 'Studio',
      description: 'Content creation and course management'
    },
    {
      name: 'Catalog',
      description: 'Course discovery and browsing'
    },
    {
      name: 'Learning',
      description: 'Learning progress and content delivery'
    },
    {
      name: 'User',
      description: 'User profile and statistics'
    },
    {
      name: 'Upload',
      description: 'File upload and media management'
    },
    {
      name: 'Notifications',
      description: 'Real-time notifications'
    },
    {
      name: 'AI',
      description: 'AI-powered features'
    },
    {
      name: 'System',
      description: 'System health and utilities'
    }
  ],
  paths: {
    // Authentication endpoints
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'User login',
        description: 'Authenticate user with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    example: 'user@example.com'
                  },
                  password: {
                    type: 'string',
                    minLength: 8,
                    example: 'SecurePassword123!'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    user: { $ref: '#/components/schemas/User' },
                    tokens: { $ref: '#/components/schemas/AuthTokens' }
                  }
                }
              }
            }
          },
          '400': {
            description: 'Invalid credentials or verification required',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    {
                      type: 'object',
                      properties: {
                        success: { type: 'boolean', example: false },
                        error: { type: 'string', example: 'Invalid credentials' }
                      }
                    },
                    {
                      type: 'object',
                      properties: {
                        requiresVerification: { type: 'boolean', example: true },
                        email: { type: 'string', example: 'user@example.com' },
                        message: { type: 'string', example: 'Verification code sent to email' }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      }
    },
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'User registration',
        description: 'Create new user account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'firstName', 'lastName'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  country: { type: 'string' },
                  city: { type: 'string' },
                  timezone: { type: 'string' },
                  languagesKnown: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  languagesLearning: {
                    type: 'array',
                    items: { type: 'string' }
                  }
                }
              }
            }
          }
        },
        responses: {
          '201': {
            description: 'User created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    user: { $ref: '#/components/schemas/User' },
                    message: { type: 'string', example: 'Registration successful. Check your email.' }
                  }
                }
              }
            }
          },
          '409': {
            description: 'User already exists',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    '/auth/verify-otp': {
      post: {
        tags: ['Authentication'],
        summary: 'Verify OTP code',
        description: 'Verify email with OTP code',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'otpCode'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  otpCode: { type: 'string', pattern: '^[0-9]{6}$' }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'OTP verified successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    user: { $ref: '#/components/schemas/User' },
                    tokens: { $ref: '#/components/schemas/AuthTokens' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current user',
        description: 'Get authenticated user information',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'User information retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    user: { $ref: '#/components/schemas/User' }
                  }
                }
              }
            }
          },
          '401': {
            description: 'Unauthorized',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' }
              }
            }
          }
        }
      }
    },
    
    // Studio endpoints
    '/studio/courses': {
      get: {
        tags: ['Studio'],
        summary: 'List creator courses',
        description: 'Get list of courses created by authenticated user',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, default: 1 }
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 }
          },
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['DRAFT', 'PUBLISHED', 'UNPUBLISHED']
            }
          }
        ],
        responses: {
          '200': {
            description: 'Courses retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    courses: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Course' }
                    },
                    pagination: { $ref: '#/components/schemas/Pagination' }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ['Studio'],
        summary: 'Create new course',
        description: 'Create a new course',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'description', 'languageTaught', 'level', 'type'],
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  shortDescription: { type: 'string' },
                  languageTaught: { type: 'string' },
                  level: {
                    type: 'string',
                    enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
                  },
                  type: {
                    type: 'string',
                    enum: ['LANGUAGE', 'CULTURE', 'OTHER']
                  },
                  region: { type: 'string' },
                  tags: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  isFree: { type: 'boolean', default: true }
                }
              }
            }
          }
        },
        responses: {
          '201': {
            description: 'Course created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    course: { $ref: '#/components/schemas/Course' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/studio/courses/{id}': {
      get: {
        tags: ['Studio'],
        summary: 'Get course details',
        description: 'Get detailed course information for editing',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Course details retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    course: { $ref: '#/components/schemas/CourseDetailed' }
                  }
                }
              }
            }
          }
        }
      },
      put: {
        tags: ['Studio'],
        summary: 'Update course',
        description: 'Update course information',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  shortDescription: { type: 'string' },
                  languageTaught: { type: 'string' },
                  level: {
                    type: 'string',
                    enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
                  },
                  type: {
                    type: 'string',
                    enum: ['LANGUAGE', 'CULTURE', 'OTHER']
                  },
                  region: { type: 'string' },
                  tags: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  isFree: { type: 'boolean' }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Course updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    course: { $ref: '#/components/schemas/Course' }
                  }
                }
              }
            }
          }
        }
      },
      delete: {
        tags: ['Studio'],
        summary: 'Delete course',
        description: 'Delete a course (only if no enrollments)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Course deleted successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Course deleted successfully' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/studio/stats': {
      get: {
        tags: ['Studio'],
        summary: 'Get creator statistics',
        description: 'Get statistics for authenticated creator',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Statistics retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    totalCourses: { type: 'integer', example: 12 },
                    publishedCourses: { type: 'integer', example: 8 },
                    draftCourses: { type: 'integer', example: 4 },
                    totalStudents: { type: 'integer', example: 256 },
                    totalRevenue: { type: 'number', example: 1250.50 },
                    averageRating: { type: 'number', example: 4.6 }
                  }
                }
              }
            }
          }
        }
      }
    },
    
    // Catalog endpoints
    '/catalog/search': {
      get: {
        tags: ['Catalog'],
        summary: 'Search courses',
        description: 'Search and filter courses',
        parameters: [
          {
            name: 'query',
            in: 'query',
            schema: { type: 'string' },
            description: 'Search query'
          },
          {
            name: 'type',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['LANGUAGE', 'CULTURE', 'OTHER']
            }
          },
          {
            name: 'language',
            in: 'query',
            schema: { type: 'string' }
          },
          {
            name: 'level',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
            }
          },
          {
            name: 'isFree',
            in: 'query',
            schema: { type: 'boolean' }
          },
          {
            name: 'sortBy',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['recent', 'rating', 'popular'],
              default: 'recent'
            }
          },
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', minimum: 1, default: 1 }
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 50, default: 12 }
          }
        ],
        responses: {
          '200': {
            description: 'Search results retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    courses: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Course' }
                    },
                    pagination: { $ref: '#/components/schemas/Pagination' }
                  }
                }
              }
            }
          }
        }
      }
    },
    
    // Learning endpoints
    '/learn/courses/{id}': {
      get: {
        tags: ['Learning'],
        summary: 'Get learning course data',
        description: 'Get course content for learning',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Course learning data retrieved',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    course: { $ref: '#/components/schemas/CourseDetailed' },
                    enrollment: { $ref: '#/components/schemas/Enrollment' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/learn/lessons/{id}/progress': {
      post: {
        tags: ['Learning'],
        summary: 'Update lesson progress',
        description: 'Mark lesson as completed and update progress',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  isCompleted: { type: 'boolean' },
                  quizScore: { type: 'number', minimum: 0, maximum: 100 }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Progress updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    progress: { $ref: '#/components/schemas/LessonProgress' }
                  }
                }
              }
            }
          }
        }
      }
    },
    
    // System endpoints
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Check API health status',
        responses: {
          '200': {
            description: 'API is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'healthy' },
                    timestamp: { type: 'string', format: 'date-time' },
                    service: { type: 'string', example: 'OpenKola Platform' },
                    version: { type: 'string', example: '1.0.0' },
                    environment: { type: 'string', example: 'production' },
                    database: { type: 'string', example: 'connected' },
                    uptime: { type: 'number', example: 3600.123 }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/docs': {
      get: {
        tags: ['System'],
        summary: 'API Documentation Info',
        description: 'Get comprehensive API documentation metadata',
        responses: {
          '200': {
            description: 'API documentation metadata',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name: { type: 'string', example: 'OpenKola Platform API' },
                    description: { type: 'string' },
                    currentVersion: { type: 'string', example: 'v1' },
                    endpoints: { type: 'object' },
                    errorCodes: { type: 'object' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'user_123' },
          email: { type: 'string', format: 'email' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          bio: { type: 'string' },
          avatar: { type: 'string', format: 'url' },
          role: {
            type: 'string',
            enum: ['USER', 'CREATOR', 'ADMIN']
          },
          status: {
            type: 'string',
            enum: ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'BANNED']
          },
          country: { type: 'string' },
          city: { type: 'string' },
          timezone: { type: 'string' },
          languagesKnown: {
            type: 'array',
            items: { type: 'string' }
          },
          languagesLearning: {
            type: 'array',
            items: { type: 'string' }
          },
          emailVerified: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      AuthTokens: {
        type: 'object',
        properties: {
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
          expiresIn: { type: 'integer', example: 604800 }
        }
      },
      Course: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          slug: { type: 'string' },
          description: { type: 'string' },
          shortDescription: { type: 'string' },
          type: {
            type: 'string',
            enum: ['LANGUAGE', 'CULTURE', 'OTHER']
          },
          languageTaught: { type: 'string' },
          level: {
            type: 'string',
            enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
          },
          region: { type: 'string' },
          tags: {
            type: 'array',
            items: { type: 'string' }
          },
          coverImage: { type: 'string', format: 'url' },
          thumbnail: { type: 'string', format: 'url' },
          status: {
            type: 'string',
            enum: ['DRAFT', 'PUBLISHED', 'UNPUBLISHED']
          },
          isPublic: { type: 'boolean' },
          isFree: { type: 'boolean' },
          rating: { type: 'number' },
          totalRatings: { type: 'integer' },
          enrollmentsCount: { type: 'integer' },
          creatorId: { type: 'string' },
          creator: { $ref: '#/components/schemas/User' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      CourseDetailed: {
        allOf: [
          { $ref: '#/components/schemas/Course' },
          {
            type: 'object',
            properties: {
              modules: {
                type: 'array',
                items: { $ref: '#/components/schemas/Module' }
              }
            }
          }
        ]
      },
      Module: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          order: { type: 'integer' },
          courseId: { type: 'string' },
          lessons: {
            type: 'array',
            items: { $ref: '#/components/schemas/Lesson' }
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      Lesson: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          content: { type: 'string' },
          type: {
            type: 'string',
            enum: ['VIDEO', 'AUDIO', 'TEXT', 'INTERACTIVE']
          },
          order: { type: 'integer' },
          videoUrl: { type: 'string', format: 'url' },
          audioUrl: { type: 'string', format: 'url' },
          duration: { type: 'integer' },
          moduleId: { type: 'string' },
          quiz: { $ref: '#/components/schemas/Quiz' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      Quiz: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          passScore: { type: 'number' },
          lessonId: { type: 'string' },
          questions: {
            type: 'array',
            items: { $ref: '#/components/schemas/QuizQuestion' }
          }
        }
      },
      QuizQuestion: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          type: {
            type: 'string',
            enum: ['MULTIPLE_CHOICE', 'TRUE_FALSE', 'TEXT']
          },
          options: {
            type: 'array',
            items: { type: 'string' }
          },
          correctAnswer: { type: 'string' },
          explanation: { type: 'string' }
        }
      },
      Enrollment: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          userId: { type: 'string' },
          courseId: { type: 'string' },
          startedAt: { type: 'string', format: 'date-time' },
          completedAt: { type: 'string', format: 'date-time' },
          progress: { type: 'number', minimum: 0, maximum: 100 }
        }
      },
      LessonProgress: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          userId: { type: 'string' },
          lessonId: { type: 'string' },
          isCompleted: { type: 'boolean' },
          completedAt: { type: 'string', format: 'date-time' },
          lastQuizScore: { type: 'number' },
          quizAttempts: { type: 'integer' }
        }
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1 },
          limit: { type: 'integer', minimum: 1 },
          total: { type: 'integer', minimum: 0 },
          totalPages: { type: 'integer', minimum: 0 }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: { type: 'string' },
          message: { type: 'string' }
        }
      }
    },
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT token obtained from login endpoint'
      }
    },
    parameters: {
      PageParam: {
        name: 'page',
        in: 'query',
        description: 'Page number for pagination',
        schema: {
          type: 'integer',
          minimum: 1,
          default: 1
        }
      },
      LimitParam: {
        name: 'limit',
        in: 'query',
        description: 'Number of items per page',
        schema: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 10
        }
      }
    }
  }
  } as const;
}

// Legacy export for backward compatibility
export const openApiSpec = generateOpenApiSpec('http://localhost:3000');