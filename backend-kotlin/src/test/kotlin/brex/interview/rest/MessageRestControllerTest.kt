package brex.interview.rest

import brex.interview.repository.MessageRepository
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.delete
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import java.util.UUID

/**
 * Integration tests: real Spring context + real H2 DB + Flyway migrations, via MockMvc.
 * Pattern to copy for every new resource: happy path, validation (400), not found (404).
 */
@SpringBootTest
@AutoConfigureMockMvc
class MessageRestControllerTest
@Autowired
constructor(
    private val mockMvc: MockMvc,
    private val messageRepository: MessageRepository
) {
    @BeforeEach
    fun cleanDb() {
        messageRepository.deleteAll()
    }

    private fun createMessage(text: String): String =
        mockMvc
            .post("/api/messages") {
                contentType = MediaType.APPLICATION_JSON
                content = """{"content": "$text"}"""
            }.andExpect {
                status { isCreated() }
                jsonPath("$.content") { value(text) }
                jsonPath("$.id") { exists() }
                jsonPath("$.createdAt") { exists() }
            }.andReturn()
            .response.contentAsString
            .let { Regex("\"id\":\"([^\"]+)\"").find(it)!!.groupValues[1] }

    @Test
    fun `lists messages newest first`() {
        createMessage("first")
        Thread.sleep(5)
        createMessage("second")

        mockMvc.get("/api/messages").andExpect {
            status { isOk() }
            jsonPath("$.length()") { value(2) }
            jsonPath("$[0].content") { value("second") }
            jsonPath("$[1].content") { value("first") }
        }
    }

    @Test
    fun `respects the limit parameter`() {
        repeat(3) { createMessage("m$it") }

        mockMvc.get("/api/messages?limit=2").andExpect {
            status { isOk() }
            jsonPath("$.length()") { value(2) }
        }
    }

    @Test
    fun `rejects an out-of-range limit`() {
        mockMvc.get("/api/messages?limit=0").andExpect { status { isBadRequest() } }
        mockMvc.get("/api/messages?limit=101").andExpect { status { isBadRequest() } }
    }

    @Test
    fun `gets a single message`() {
        val id = createMessage("hello")

        mockMvc.get("/api/messages/$id").andExpect {
            status { isOk() }
            jsonPath("$.content") { value("hello") }
        }
    }

    @Test
    fun `returns 404 problem detail for unknown message`() {
        mockMvc.get("/api/messages/${UUID.randomUUID()}").andExpect {
            status { isNotFound() }
            jsonPath("$.status") { value(404) }
            jsonPath("$.detail") { exists() }
        }
    }

    @Test
    fun `rejects blank content`() {
        mockMvc
            .post("/api/messages") {
                contentType = MediaType.APPLICATION_JSON
                content = """{"content": "   "}"""
            }.andExpect {
                status { isBadRequest() }
                jsonPath("$.status") { value(400) }
            }
    }

    @Test
    fun `rejects missing body field`() {
        mockMvc
            .post("/api/messages") {
                contentType = MediaType.APPLICATION_JSON
                content = "{}"
            }.andExpect { status { isBadRequest() } }
    }

    @Test
    fun `deletes a message`() {
        val id = createMessage("bye")

        mockMvc.delete("/api/messages/$id").andExpect { status { isNoContent() } }
        mockMvc.get("/api/messages/$id").andExpect { status { isNotFound() } }
    }

    @Test
    fun `serves the OpenAPI spec`() {
        mockMvc.get("/v3/api-docs").andExpect {
            status { isOk() }
            jsonPath("$.paths['/api/messages']") { exists() }
        }
    }
}
