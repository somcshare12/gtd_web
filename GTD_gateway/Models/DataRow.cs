public record DataRow(
    int      Id,
    string?  Area,
    string?  Category,
    string?  Sub_Category,
    string?  Captured_Item,
    string?  Actionable,
    string?  Outcome_Type,
    string?  Next_Action,
    string?  Allocated_Duration,
    DateTime? Due_Date,
    string?  Priority,
    string?  Status
);