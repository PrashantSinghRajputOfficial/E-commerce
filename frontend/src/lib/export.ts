export const exportToCSV = (data: any[], filename: string, fallbackHeaders?: string[]) => {
  const separator = ",";
  let keys: string[] = [];
  
  if (data && data.length > 0) {
    keys = Object.keys(data[0]);
  } else if (fallbackHeaders) {
    keys = fallbackHeaders;
  }

  if (keys.length === 0) return;

  const rows = data && data.length > 0 
    ? data.map((row) =>
        keys
          .map((key) => {
            let cell = row[key] === null || row[key] === undefined ? "" : row[key];
            cell = cell instanceof Date ? cell.toLocaleString() : cell.toString().replace(/"/g, '""');
            if (cell.search(/("|,|\n)/g) >= 0) {
              cell = `"${cell}"`;
            }
            return cell;
          })
          .join(separator)
      )
    : ["No data recorded for this period"];
  
  const csvContent = [
    keys.join(separator),
    ...rows
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
