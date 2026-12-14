package brex.interview.repository

import brex.interview.model.Message
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import java.util.UUID

interface MessageRepository : JpaRepository<Message, UUID> {
    fun findAllByOrderByCreatedAtDesc(pageable: Pageable): List<Message>
}
