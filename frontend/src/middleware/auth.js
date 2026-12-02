export default function auth({ next, router }) {
  const isAuthenticated = localStorage.getItem("authToken"); // Remplacez par votre propre méthode de vérification

  if (!isAuthenticated) {
    return router.push("/login"); // Redirige vers la page de connexion si l'utilisateur n'est pas authentifié
  }

  return next();
}