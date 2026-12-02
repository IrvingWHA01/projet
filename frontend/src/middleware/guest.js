export default function guest({ next, router }) {
  const isAuthenticated = localStorage.getItem("authToken");

  if (isAuthenticated) {
    return router.push("/dashboard-default"); // Si l'utilisateur est déjà authentifié, redirection vers le tableau de bord
  }

  return next();
}
