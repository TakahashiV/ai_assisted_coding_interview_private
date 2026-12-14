package brex.interview.rest

import brex.interview.dto.CreateExpenseRequest
import brex.interview.dto.ExpenseDTO
import brex.interview.dto.ExpenseSummaryDTO
import brex.interview.dto.RejectExpenseRequest
import brex.interview.dto.toDTO
import brex.interview.model.ExpenseStatus
import brex.interview.service.ExpenseService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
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
@RequestMapping("/api/expenses", produces = [MediaType.APPLICATION_JSON_VALUE])
class ExpenseRestController(
    private val expenseService: ExpenseService
) {
    @GetMapping
    fun list(
        @RequestParam(required = false) status: ExpenseStatus?
    ): List<ExpenseDTO> = expenseService.list(status).map { it.toDTO() }

    @GetMapping("/summary")
    fun summary(): ExpenseSummaryDTO = expenseService.summary()

    @GetMapping("/{id}")
    fun get(
        @PathVariable id: UUID
    ): ExpenseDTO = expenseService.get(id).toDTO()

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(
        @Valid @RequestBody
        request: CreateExpenseRequest
    ): ExpenseDTO = expenseService.create(request).toDTO()

    @PostMapping("/{id}/approve")
    fun approve(
        @PathVariable id: UUID
    ): ExpenseDTO = expenseService.approve(id).toDTO()

    @PostMapping("/{id}/reject")
    fun reject(
        @PathVariable id: UUID,
        @Valid
        @RequestBody(required = false)
        request: RejectExpenseRequest?
    ): ExpenseDTO = expenseService.reject(id, request?.reason).toDTO()
}
