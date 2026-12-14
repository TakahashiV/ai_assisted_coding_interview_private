package brex.interview.error

/** Throw from services; mapped to HTTP 404 by [ApiExceptionHandler]. */
class NotFoundException(message: String) : RuntimeException(message)

/** Throw from services for business-rule violations; mapped to HTTP 409. */
class ConflictException(message: String) : RuntimeException(message)
