package brex.interview.service

import brex.interview.error.NotFoundException
import brex.interview.model.Message
import brex.interview.repository.MessageRepository
import org.springframework.data.domain.PageRequest
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
@Transactional(readOnly = true)
class MessageService(
    private val messageRepository: MessageRepository
) {
    fun listLatest(limit: Int): List<Message> = messageRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, limit))

    fun get(id: UUID): Message = messageRepository.findById(id).orElseThrow { NotFoundException("Message $id not found") }

    @Transactional
    fun create(content: String): Message = messageRepository.save(Message(content = content.trim()))

    @Transactional
    fun delete(id: UUID) {
        val message = get(id)
        messageRepository.delete(message)
    }
}
