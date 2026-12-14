package brex.interview.model

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

@Entity
@Table(name = "messages")
class Message(
    @Id
    val id: UUID = UUID.randomUUID(),
    @Column(nullable = false, length = 500)
    var content: String,
    @Column(name = "created_at", nullable = false)
    val createdAt: Instant = Instant.now()
)
