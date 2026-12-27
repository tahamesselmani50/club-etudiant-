export function notFound(req, res) {
  res.status(404).json({ message: 'Route introuvable.' });
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ message: 'Cette donnée existe déjà.' });
  if (error.name === 'ValidationError' || error.name === 'CastError' || error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Vérifiez les champs envoyés.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'La requête est trop volumineuse.' });
  }
  if (error.status) return res.status(error.status).json({ message: error.message });
  console.error(error.name);
  res.status(500).json({ message: 'Une erreur est survenue sur le serveur.' });
}
