// An error with a status is sent to the client by middleware/error.js.
export default class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
