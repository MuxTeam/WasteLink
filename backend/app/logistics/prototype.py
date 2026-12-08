from app.schemas.contracts import Evidence, RouteResult


def preview_route() -> RouteResult:
    """An explicit placeholder until road-network routing is available."""
    return RouteResult(
        status="incomplete",
        evidence=[Evidence(reliability="fixture")],
        limitations=["No road route calculated"],
    )
