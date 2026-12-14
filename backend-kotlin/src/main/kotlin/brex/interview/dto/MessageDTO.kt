package brex.interview.dto

import brex.interview.model.Message
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.UUID

/** API response shape. Never expose JPA entities directly. */
data class MessageDTO(
    val id: UUID,
    val content: String,
    val createdAt: Instant
)

/** Request body for POST /api/messages. */
data class CreateMessageRequest(
    @field:NotBlank
    @field:Size(max = 500)
    val content: String
)

fun Message.toDTO() = MessageDTO(id = id, content = content, createdAt = createdAt)
