import type { AbstractIntlMessages } from "next-intl";

// Types pour les messages de traduction
export interface Messages extends AbstractIntlMessages {
  common: {
    loading: string;
    error: string;
    success: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    create: string;
    search: string;
    filter: string;
    sort: string;
    next: string;
    previous: string;
    back: string;
    close: string;
    open: string;
    yes: string;
    no: string;
    required: string;
    optional: string;
    welcome: string;
    description: string;
  };
  navigation: {
    home: string;
    courses: string;
    learn: string;
    studio: string;
    community: string;
    profile: string;
    settings: string;
    logout: string;
  };
  auth: {
    login: string;
    register: string;
    email: string;
    password: string;
    confirmPassword: string;
    forgotPassword: string;
    resetPassword: string;
    verifyOTP: string;
    otpSent: string;
    otpExpired: string;
    invalidOTP: string;
    accountCreated: string;
    loginSuccess: string;
    logoutSuccess: string;
    passwordReset: string;
  };
  catalog: {
    exploreCourses: string;
    searchCourses: string;
    filterBy: string;
    sortBy: string;
    courseType: string;
    language: string;
    level: string;
    region: string;
    tags: string;
    recent: string;
    popular: string;
    topRated: string;
    free: string;
    premium: string;
    enroll: string;
    continue: string;
    preview: string;
  };
  learning: {
    continueLearning: string;
    myCourses: string;
    progress: string;
    completed: string;
    inProgress: string;
    notStarted: string;
    lesson: string;
    module: string;
    quiz: string;
    score: string;
    pass: string;
    fail: string;
    retry: string;
    nextLesson: string;
    previousLesson: string;
    description: string;
  };
  studio: {
    createCourse: string;
    editCourse: string;
    courseTitle: string;
    courseDescription: string;
    courseType: string;
    targetLanguage: string;
    cefrLevel: string;
    region: string;
    tags: string;
    courseImage: string;
    addModule: string;
    addLesson: string;
    publish: string;
    unpublish: string;
    draft: string;
    published: string;
    uploadResources: string;
    description: string;
  };
  community: {
    comments: string;
    reviews: string;
    rating: string;
    addComment: string;
    addReview: string;
    editReview: string;
    deleteComment: string;
    report: string;
    moderate: string;
    spam: string;
    inappropriate: string;
    description: string;
  };
  profile: {
    personalInfo: string;
    name: string;
    bio: string;
    languages: string;
    interests: string;
    location: string;
    avatar: string;
    creatorMode: string;
    publicProfile: string;
    myCourses: string;
    createdCourses: string;
    enrolledCourses: string;
  };
  errors: {
    somethingWentWrong: string;
    notFound: string;
    unauthorized: string;
    forbidden: string;
    validationError: string;
    networkError: string;
    serverError: string;
  };
}

// Type pour la locale
export type Locale = "en" | "fr";

// Type pour les paramètres de route
export interface LocaleParams {
  params: {
    locale: Locale;
  };
}
