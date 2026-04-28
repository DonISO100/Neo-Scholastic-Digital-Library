// Tiny React app — period-appropriate behaviour only.
// Renders the A–Z index, the catalogue table grouped by surname-letter,
// and an inline bibliographic detail panel when an author is opened.

const { useState, useMemo, useEffect } = React;

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function App() {
  const authors = window.AUTHORS;
  const [openId, setOpenId] = useState(null);

  // sort by surname
  const sorted = useMemo(
    () => [...authors].sort((a, b) => a.sort.localeCompare(b.sort)),
    [authors]
  );

  // group by first letter of surname
  const groups = useMemo(() => {
    const m = {};
    for (const a of sorted) {
      const k = a.sort[0].toUpperCase();
      (m[k] = m[k] || []).push(a);
    }
    return m;
  }, [sorted]);

  const presentLetters = new Set(Object.keys(groups));

  const opened = sorted.find((a) => a.sort === openId);

  // jump to letter via the A–Z bar
  const jumpTo = (letter) => {
    const el = document.getElementById("L-" + letter);
    if (el) {
      // gentle period-appropriate jump (no smooth scroll)
      window.location.hash = "L-" + letter;
    }
  };

  // Render the detail panel into its own mount point outside the <table>
  useEffect(() => {
    const mount = document.getElementById("detail-mount");
    if (!mount) return;
    if (!mount._root) mount._root = ReactDOM.createRoot(mount);
    mount._root.render(
      opened ? <Detail author={opened} onClose={() => setOpenId(null)} /> : null
    );
  }, [opened]);

  return (
    <Catalogue
      groups={groups}
      openId={openId}
      onOpen={(id) => setOpenId(id === openId ? null : id)} />);


}

function AZBar({ present, onJump }) {
  return (
    <React.Fragment>
      {ALPHABET.map((L, i) => {
        const has = present.has(L);
        return (
          <React.Fragment key={L}>
            {has ?
            <a
              href={"#L-" + L}
              onClick={(e) => {
                e.preventDefault();
                onJump(L);
              }}>
              
                {L}
              </a> :

            <span className="disabled">{L}</span>
            }
            {i < ALPHABET.length - 1 ? " " : null}
          </React.Fragment>);

      })}
    </React.Fragment>);

}

function Catalogue({ groups, openId, onOpen }) {
  const letters = Object.keys(groups).sort();
  return (
    <React.Fragment>
      <thead>
        <tr>
          <th style={{ width: "60%" }}>Author</th>
          <th style={{ width: "22%" }}>Dates Active</th>
          <th className="works" style={{ width: "18%" }}>Works Listed</th>
        </tr>
      </thead>
      <tbody>
        {letters.map((L) =>
        <React.Fragment key={L}>
            <tr className="letterhead" id={"L-" + L}>
              <td colSpan="3">{L}</td>
            </tr>
            {groups[L].map((a) =>
          <tr
            key={a.sort}
            onClick={() => onOpen(a.sort)}
            style={{ cursor: "pointer" }}
            title="Click for bibliographic note">
            
                <td>
                  <a
                href={"#author-" + a.sort}
                onClick={(e) => {
                  e.preventDefault();
                  onOpen(a.sort);
                }}>
                
                    {a.name}
                  </a>
                </td>
                <td className="dates">{a.dates}</td>
                <td className="works">{a.works}</td>
              </tr>
          )}
          </React.Fragment>
        )}
      </tbody>
    </React.Fragment>);

}

function Detail({ author, onClose }) {
  return (
    <div className="detail" id={"author-" + author.sort}>
      <a className="close" href="#" onClick={(e) => {e.preventDefault();onClose();}}>
        [close]
      </a>
      <h3>{author.name}</h3>
      <div className="meta">
        {author.dates} &nbsp;·&nbsp; {author.school}
      </div>
      <p className="biblio">{author.note}</p>

      <h4 style={{ margin: "8px 0 2px 0", fontSize: 13 }}>
        Catalogued editions
      </h4>
      <ul className="biblio">
        {author.bibliography.map((w, i) =>
        <li key={i}>
            <i>{w.title}</i>. {w.year}.{" "}
            <a href="#">[{w.source}]</a>
          </li>
        )}
      </ul>

      <p style={{ fontSize: 12, color: "#555", margin: "6px 0 0 0" }}>
        Links lead to external repositories and open in a new window.
      </p>
    </div>);

}

// Mount A–Z into its slot, and the catalogue (thead/tbody) into the table.
ReactDOM.createRoot(document.getElementById("azindex")).render(
  <AZBarMount />
);

function AZBarMount() {
  // small wrapper so the AZBar can compute presence the same way as App
  const authors = window.AUTHORS;
  const present = new Set(authors.map((a) => a.sort[0].toUpperCase()));
  const jumpTo = (L) => {window.location.hash = "L-" + L;};
  return <AZBar present={present} onJump={jumpTo} />;
}

ReactDOM.createRoot(document.getElementById("catalogue")).render(<App />);