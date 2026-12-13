import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { RouteHelmet as Helmet } from "@/components/RouteSeo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <Helmet>
        <title>404 · Поиск страницы | Александра Моисеева</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="text-center">
        <h1 className="mb-4 text-2xl sm:text-3xl md:text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Проверьте адрес страницы или перейдите на главную</p>
        <a href="/" className="text-primary underline hover:text-primary/90">
          Вернуться на главную
        </a>
      </div>
    </div>
  );
};

export default NotFound;
