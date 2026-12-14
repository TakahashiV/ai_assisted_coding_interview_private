package brex.interview.dto

import brex.interview.model.Expense
import brex.interview.model.ExpenseCategory
import brex.interview.model.ExpenseStatus
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.time.Instant
import java.util.UUID

data class ExpenseDTO(
    val id: UUID,
    val merchant: String,
    val amountCents: Long,
    val category: ExpenseCategory,
    val description: String?,
    val submittedBy: String,
    val status: ExpenseStatus,
    val rejectionReason: String?,
    val createdAt: Instant,
    val decidedAt: Instant?
)

data class CreateExpenseRequest(
    @field:NotBlank
    @field:Size(max = 120)
    val merchant: String,
    @field:NotNull
    @field:Min(1)
    @field:Max(MAX_AMOUNT_CENTS)
    val amountCents: Long?,
    @field:NotNull
    val category: ExpenseCategory?,
    @field:Size(max = 500)
    val description: String? = null,
    @field:NotBlank
    @field:Size(max = 120)
    val submittedBy: String
) {
    companion object {
        const val MAX_AMOUNT_CENTS = 10_000_000L
    }
}

data class RejectExpenseRequest(
    @field:Size(max = 500)
    val reason: String? = null
)

data class StatusTotalDTO(
    val count: Long,
    val totalCents: Long
)

data class ExpenseSummaryDTO(
    val pending: StatusTotalDTO,
    val approved: StatusTotalDTO,
    val rejected: StatusTotalDTO
)

fun Expense.toDTO() =
    ExpenseDTO(
        id = id,
        merchant = merchant,
        amountCents = amountCents,
        category = category,
        description = description,
        submittedBy = submittedBy,
        status = status,
        rejectionReason = rejectionReason,
        createdAt = createdAt,
        decidedAt = decidedAt
    )
