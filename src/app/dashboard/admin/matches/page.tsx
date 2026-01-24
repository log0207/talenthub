export default function MatchesPage() {
    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Candidate-Job Matches</h1>
            <p className="text-muted-foreground mb-6">Manage candidate to job matches</p>

            <div className="rounded-lg border p-8 text-center text-muted-foreground">
                <p>No matches to display.</p>
            </div>
        </div>
    );
}
