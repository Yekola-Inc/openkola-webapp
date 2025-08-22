import { useTranslations } from "next-intl";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";

export default function HomePage() {
  const t = useTranslations();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center py-20">
        <h1 className="text-6xl font-bold mb-6">
          {t("common.welcome")} OpenKola
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          {t("common.description")}
        </p>
        <div className="flex gap-4 justify-center">
          <Button color="primary" size="lg">
            {t("catalog.exploreCourses")}
          </Button>
          <Button variant="bordered" size="lg">
            {t("auth.register")}
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">
              {t("learning.continueLearning")}
            </h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600">{t("learning.description")}</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">
              {t("studio.createCourse")}
            </h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600">{t("studio.description")}</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">{t("community.comments")}</h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600">{t("community.description")}</p>
          </CardBody>
        </Card>
      </section>
    </div>
  );
}
