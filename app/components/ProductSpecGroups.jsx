import styles from "./product-specs.module.css";

export default function ProductSpecGroups({ groups }) {
  const populated = groups.filter(({ rows }) => rows.length > 0);
  if (!populated.length) return null;
  return (
    <div className={styles.groups}>
      {populated.map(({ title, rows }) => (
        <div key={title} className={styles.group}>
          <h4>{title}</h4>
          <dl>
            {rows.map(([label, value], index) => (
              <div key={`${label}-${index}`}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
