package brex.interview.rest

import brex.interview.dto.CreateMessageRequest
import brex.interview.dto.MessageDTO
import brex.interview.dto.toDTO
import brex.interview.service.MessageService
import jakarta.validation.Valid
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController
import java.util.UUID

@RestController
@RequestMapping("/api/messages", produces = [MediaType.APPLICATION_JSON_VALUE])
class MessageRestController(
    private val messageService: MessageService
) {
    @GetMapping
    fun list(
        @RequestParam(defaultValue = "20")
        @Min(1)
        @Max(100)
        limit: Int
    ): List<MessageDTO> = messageService.listLatest(limit).map { it.toDTO() }

    @GetMapping("/{id}")
    fun get(
        @PathVariable id: UUID
    ): MessageDTO = messageService.get(id).toDTO()

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(
        @Valid @RequestBody
        request: CreateMessageRequest
    ): MessageDTO = messageService.create(request.content).toDTO()

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(
        @PathVariable id: UUID
    ) = messageService.delete(id)
}
