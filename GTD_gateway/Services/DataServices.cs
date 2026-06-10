using Dapper;
using Microsoft.Data.SqlClient;

public class DataService(SqlConnection db)
{
    // ⚠️ Whitelist — add/remove to match your actual columns
private static readonly HashSet<string> AllowedColumns =
    ["Id", "Area", "Category", "Sub_Category", "Captured_Item",
     "Actionable", "Outcome_Type", "Next_Action", "Allocated_Duration",
     "Due_Date", "Priority", "Status"];

    private static string SafeColumn(string? col) =>
        AllowedColumns.Contains(col ?? "") ? col! : "Id";

    public async Task<PagedResult<DataRow>> GetPagedAsync(QueryParams q)
    {
        var offset    = (q.Page - 1) * q.PageSize;
        var col       = SafeColumn(q.SortColumn);
        var dir       = q.SortDir?.ToLower() == "desc" ? "DESC" : "ASC";
        var hasFilter = !string.IsNullOrWhiteSpace(q.Filter);
        var where = hasFilter
            ? """
            WHERE Area          LIKE @filter
                OR Category      LIKE @filter
                OR Sub_Category  LIKE @filter
                OR Captured_Item LIKE @filter
                OR Outcome_Type  LIKE @filter
                OR Next_Action   LIKE @filter
                OR Priority      LIKE @filter
                OR Status        LIKE @filter
            """
            : "";

        // ⚠️ Replace TelemetryData with your actual table name
        var sql = $"""
            SELECT *
            FROM   [GTD].[dbo].[GTD_Capture1]
            {where}
            ORDER  BY [{col}] {dir}
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;

            SELECT COUNT(*)
            FROM   [GTD].[dbo].[GTD_Capture1]
            {where};
            """;

        var param = new
        {
            filter   = $"%{q.Filter}%",
            offset,
            pageSize = q.PageSize
        };

        await db.OpenAsync();
        using var multi = await db.QueryMultipleAsync(sql, param);

        var data  = await multi.ReadAsync<DataRow>();
        var total = await multi.ReadSingleAsync<int>();

        return new PagedResult<DataRow>(data, total, q.Page, q.PageSize);
    }
}