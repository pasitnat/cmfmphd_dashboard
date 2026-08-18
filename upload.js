function showUploadError(message) {
  document.getElementById('uploadError').textContent = message;
}

const SUPPORTED_EXTENSIONS = ['csv', 'xlsx', 'xls'];

function getFileExtension(fileName) {
  const match = String(fileName || '').toLowerCase().match(/\.([^.]+)$/);
  return match ? match[1] : '';
}

async function handleFile(file) {
  if (!file) return;
  showUploadError('');

  const extension = getFileExtension(file.name);
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    showUploadError('Unsupported file type. Please choose a CSV or Excel (.xlsx, .xls) file.');
    return;
  }

  try {
    let students;
    if (extension === 'csv') {
      students = csvToStudents(await file.text());
    } else {
      if (typeof XLSX === 'undefined') {
        throw new Error('The Excel reader could not be loaded. Please check your internet connection and try again.');
      }

      const workbook = XLSX.read(await file.arrayBuffer());
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) throw new Error('The Excel workbook does not contain any worksheets.');

      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
        header: 1,
        defval: '',
        raw: false,
      });
      students = rowsToStudents(rows);
    }

    saveStudents(students);
    window.location.href = 'dashboard.html';
  } catch (err) {
    showUploadError(err.message || 'Failed to parse the selected file.');
  }
}

function setupUpload() {
  const dropzone = document.getElementById('dropzone');
  const input = document.getElementById('fileInput');

  input.addEventListener('change', () => handleFile(input.files[0]));

  ['dragenter', 'dragover'].forEach(evt =>
    dropzone.addEventListener(evt, e => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    })
  );
  ['dragleave', 'drop'].forEach(evt =>
    dropzone.addEventListener(evt, e => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    })
  );
  dropzone.addEventListener('drop', e => {
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFile(file);
  });
}

setupUpload();
