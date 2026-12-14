package brex.interview.rest

import brex.interview.repository.ExpenseRepository
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.http.MediaType
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.get
import org.springframework.test.web.servlet.post
import java.util.UUID

@SpringBootTest
@AutoConfigureMockMvc
class ExpenseRestControllerTest
@Autowired
constructor(
    private val mockMvc: MockMvc,
    private val expenseRepository: ExpenseRepository
) {
    @BeforeEach
    fun cleanDb() {
        expenseRepository.deleteAll()
    }

    private fun createExpense(
        merchant: String = "Uber",
        amountCents: Long = 2500,
        category: String = "TRAVEL"
    ): String =
        mockMvc
            .post("/api/expenses") {
                contentType = MediaType.APPLICATION_JSON
                content =
                    """{"merchant":"$merchant","amountCents":$amountCents,"category":"$category","submittedBy":"Ana"}"""
            }.andExpect {
                status { isCreated() }
                jsonPath("$.status") { value("PENDING") }
                jsonPath("$.amountCents") { value(amountCents) }
            }.andReturn()
            .response.contentAsString
            .let { Regex("\"id\":\"([^\"]+)\"").find(it)!!.groupValues[1] }

    private fun postJson(
        path: String,
        body: String
    ) = mockMvc.post(path) {
        contentType = MediaType.APPLICATION_JSON
        content = body
    }

    @Test
    fun `creates an expense as pending`() {
        val id = createExpense()

        mockMvc.get("/api/expenses/$id").andExpect {
            status { isOk() }
            jsonPath("$.merchant") { value("Uber") }
            jsonPath("$.decidedAt") { doesNotExist() }
        }
    }

    @Test
    fun `rejects invalid create requests`() {
        val bad =
            listOf(
                """{"merchant":"","amountCents":100,"category":"MEALS","submittedBy":"Ana"}""",
                """{"merchant":"X","amountCents":0,"category":"MEALS","submittedBy":"Ana"}""",
                """{"merchant":"X","amountCents":10000001,"category":"MEALS","submittedBy":"Ana"}""",
                """{"merchant":"X","amountCents":100,"category":"NOPE","submittedBy":"Ana"}""",
                """{"merchant":"X","amountCents":100,"submittedBy":"Ana"}""",
                """{"amountCents":100,"category":"MEALS","submittedBy":"Ana"}"""
            )
        bad.forEach { body ->
            postJson("/api/expenses", body).andExpect { status { isBadRequest() } }
        }
    }

    @Test
    fun `lists newest first and filters by status`() {
        val first = createExpense(merchant = "First")
        Thread.sleep(5)
        createExpense(merchant = "Second")
        postJson("/api/expenses/$first/approve", "").andExpect { status { isOk() } }

        mockMvc.get("/api/expenses").andExpect {
            jsonPath("$.length()") { value(2) }
            jsonPath("$[0].merchant") { value("Second") }
        }
        mockMvc.get("/api/expenses?status=APPROVED").andExpect {
            jsonPath("$.length()") { value(1) }
            jsonPath("$[0].merchant") { value("First") }
        }
        mockMvc.get("/api/expenses?status=BOGUS").andExpect { status { isBadRequest() } }
    }

    @Test
    fun `returns 404 for unknown expense`() {
        val id = UUID.randomUUID()
        mockMvc.get("/api/expenses/$id").andExpect { status { isNotFound() } }
        postJson("/api/expenses/$id/approve", "").andExpect { status { isNotFound() } }
        postJson("/api/expenses/$id/reject", "{}").andExpect { status { isNotFound() } }
    }

    @Test
    fun `approves a pending expense`() {
        val id = createExpense()

        postJson("/api/expenses/$id/approve", "").andExpect {
            status { isOk() }
            jsonPath("$.status") { value("APPROVED") }
            jsonPath("$.decidedAt") { exists() }
        }
    }

    @Test
    fun `rejects a pending expense with a reason`() {
        val id = createExpense()

        postJson("/api/expenses/$id/reject", """{"reason":"Missing receipt"}""").andExpect {
            status { isOk() }
            jsonPath("$.status") { value("REJECTED") }
            jsonPath("$.rejectionReason") { value("Missing receipt") }
        }
    }

    @Test
    fun `reject works without a body`() {
        val id = createExpense()
        mockMvc.post("/api/expenses/$id/reject").andExpect {
            status { isOk() }
            jsonPath("$.status") { value("REJECTED") }
        }
    }

    @Test
    fun `decisions are final - second decision is a 409`() {
        val id = createExpense()
        postJson("/api/expenses/$id/approve", "").andExpect { status { isOk() } }

        postJson("/api/expenses/$id/approve", "").andExpect {
            status { isConflict() }
            jsonPath("$.detail") { value("Expense is already approved") }
        }
        postJson("/api/expenses/$id/reject", "{}").andExpect { status { isConflict() } }
    }

    @Test
    fun `summary totals counts and cents per status`() {
        val a = createExpense(amountCents = 1000)
        createExpense(amountCents = 2000)
        createExpense(amountCents = 4000)
        postJson("/api/expenses/$a/approve", "").andExpect { status { isOk() } }

        mockMvc.get("/api/expenses/summary").andExpect {
            status { isOk() }
            jsonPath("$.pending.count") { value(2) }
            jsonPath("$.pending.totalCents") { value(6000) }
            jsonPath("$.approved.count") { value(1) }
            jsonPath("$.approved.totalCents") { value(1000) }
            jsonPath("$.rejected.count") { value(0) }
            jsonPath("$.rejected.totalCents") { value(0) }
        }
    }
}
