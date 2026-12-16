const SOURCE_URL = "https://data.sba.gov/dataset/7a-504-foia";

export default function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="page caption">
        <p>
          Loan data: U.S. Small Business Administration, <a href={SOURCE_URL}>7(a) and 504 FOIA data</a> on
          data.sba.gov, a public U.S. government source. This site is independent and not affiliated with the SBA. It
          publishes totals only, never a borrower&apos;s name or address.
        </p>
      </div>
    </footer>
  );
}
