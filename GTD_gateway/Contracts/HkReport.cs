namespace SpecterGateway.Contracts;

public record TmNatsParameter(
    string Code,
    string Description,
    string EngValue,
    string Unit);

public record HkNatsReport(
    int    Sid,
    int    Service,
    int    Subservice,
    string Module,
    string Timestamp,
    TmNatsParameter[] Parameters);