public record QueryParams(
    int Page = 1,
    int PageSize = 20,
    string? SortColumn = "Id",
    string? SortDir = "asc",
    string? Filter = null
);