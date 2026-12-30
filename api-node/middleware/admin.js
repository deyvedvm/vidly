// 401 Unauthorized: not logged in
// 403 Forbidden: logged in, but not allowed
export default function (req, res, next) {
  if (!req.user.isAdmin) return res.status(403).send("Access denied.");

  next();
}
