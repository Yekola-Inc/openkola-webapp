"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DocsPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the API documentation
    router.push("/api/v1/docs");
  }, [router]);

  return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
      <div className="animate-spin h-8 w-8 border-2 border-ai border-t-transparent rounded-full"></div>
    </div>
  );
}