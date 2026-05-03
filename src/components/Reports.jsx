import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

const Reports = () => {
  const [totalHours, setTotalHours] = useState('00:00:00');
  const [billableHours, setBillableHours] = useState('00:00:00');
  const [amount, setAmount] = useState('$0.00');
  const [averageDailyHours, setAverageDailyHours] = useState('0.00 Hours');
  const [projectDistribution, setProjectDistribution] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [projectBreakdown, setProjectBreakdown] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState('Summary');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedProject, setSelectedProject] = useState('All');
  const [showProjectFilter, setShowProjectFilter] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [notification, setNotification] = useState(null);
  const projectFilterRef = useRef(null);

  const formatDuration = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getISOWeekKey = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
    const week1 = new Date(d.getFullYear(), 0, 4);
    const weekNumber = 1 + Math.round(((d - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
    return `${d.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
  };

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [timeLogsRes, projectsRes] = await Promise.all([
          fetch('http://localhost:8081/api/time-logs'),
          fetch('http://localhost:8081/api/projects')
        ]);
        const timeLogs = timeLogsRes.ok ? await timeLogsRes.json() : [];
        const projectsData = projectsRes.ok ? await projectsRes.json() : [];
        setProjects(projectsData);

        const projectColorMap = {};
        projectsData.forEach(p => { projectColorMap[p.name] = p.color || '#9CA3AF'; });

        let filteredLogs = timeLogs;
        if (selectedProject !== 'All') {
          filteredLogs = timeLogs.filter(log => log.projectName === selectedProject);
        }
        if (dateRange.start && dateRange.end) {
          filteredLogs = filteredLogs.filter(log => {
            const d = new Date(log.startTime);
            return d >= new Date(dateRange.start) && d <= new Date(dateRange.end + 'T23:59:59');
          });
        }

        const totalSeconds = filteredLogs.reduce((sum, log) => sum + (log.durationSeconds || 0), 0);
        setTotalHours(formatDuration(totalSeconds));

        const billableSec = filteredLogs.filter(log => log.projectId != null).reduce((sum, log) => sum + (log.durationSeconds || 0), 0);
        setBillableHours(formatDuration(billableSec));
        setAmount(`$${((billableSec / 3600) * 50).toFixed(2)}`);

        const uniqueDays = new Set(filteredLogs.map(log => new Date(log.startTime).toISOString().split('T')[0])).size;
        setAverageDailyHours(`${uniqueDays > 0 ? (totalSeconds / 3600 / uniqueDays).toFixed(2) : '0.00'} Hours`);

        const projectDurations = {};
        const projectColorFromLogs = {};
        filteredLogs.forEach(log => {
          const name = log.projectName || 'Without proj';
          projectDurations[name] = (projectDurations[name] || 0) + log.durationSeconds;
          if (log.projectColor) projectColorFromLogs[name] = log.projectColor;
        });

        setProjectDistribution(
          Object.entries(projectDurations).map(([name, duration]) => ({
            name,
            percentage: parseFloat(totalSeconds > 0 ? (duration / totalSeconds * 100).toFixed(2) : 0),
            color: projectColorFromLogs[name] || projectColorMap[name] || '#9CA3AF'
          })).sort((a, b) => b.percentage - a.percentage)
        );

        const weeklyDurations = {};
        filteredLogs.forEach(log => {
          const key = getISOWeekKey(new Date(log.startTime));
          weeklyDurations[key] = (weeklyDurations[key] || 0) + log.durationSeconds;
        });
        setWeeklyData(
          Object.entries(weeklyDurations).map(([week, duration]) => ({
            week,
            label: week.replace(/^\d{4}-/, ''),
            hours: parseFloat((duration / 3600).toFixed(1))
          })).sort((a, b) => a.week.localeCompare(b.week))
        );

        setProjectBreakdown(
          Object.entries(projectDurations).map(([name, duration]) => ({
            name,
            duration: formatDuration(duration),
            percentage: `${totalSeconds > 0 ? (duration / totalSeconds * 100).toFixed(2) : 0}%`,
            color: projectColorFromLogs[name] || projectColorMap[name] || '#9CA3AF'
          })).sort((a, b) => parseFloat(b.percentage.replace('%', '')) - parseFloat(a.percentage.replace('%', '')))
        );
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [selectedProject, dateRange]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (projectFilterRef.current && !projectFilterRef.current.contains(e.target)) {
        setShowProjectFilter(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExportCSV = () => {
    const headers = ['Project', 'Duration', 'Percentage'];
    const rows = projectBreakdown.map(item => [item.name, item.duration, item.percentage]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportModal(false);
    showNotif('Report exported as CSV!');
  };

  const handleCreateInvoice = () => {
    const invoiceData = {
      date: new Date().toLocaleDateString(),
      billableHours,
      amount,
      projects: projectBreakdown.filter(p => p.name !== 'Without proj')
    };
    const text = [
      `INVOICE - ${invoiceData.date}`,
      `Focus Days: ${invoiceData.billableHours}`,
      `Total Projects Amounts: ${invoiceData.amount}`,
      '',
      'Project Breakdown:',
      ...invoiceData.projects.map(p => `  ${p.name}: ${p.duration} (${p.percentage})`)
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setShowInvoiceModal(false);
    showNotif('Invoice created!');
  };

  const handleShare = () => {
    const shareText = `Time Report - Total: ${totalHours}, Focus Days: ${billableHours}, Total Projects Amounts: ${amount}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      showNotif('Report summary copied to clipboard!');
    }
    setShowShareModal(false);
  };

  const handleDateApply = () => {
    setShowDatePicker(false);
    showNotif(`Filter applied: ${dateRange.start || '...'} to ${dateRange.end || '...'}`);
  };

  const handleDateReset = () => {
    setDateRange({ start: '', end: '' });
    setShowDatePicker(false);
  };

  const tabs = ['Summary', 'Detailed', 'Workload', 'Profitability', 'My reports'];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reports</h1>
        <div className="flex items-center space-x-4">
          <button className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors" onClick={() => setShowInvoiceModal(true)}>
            Create invoice
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors" onClick={() => setShowExportModal(true)}>
            Export
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors" onClick={() => window.location.href = '/settings'}>
            Settings
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors" onClick={() => setShowShareModal(true)}>
            Save and share
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64"><div className="text-gray-500">Loading...</div></div>
      ) : (
      <>
      <div className="border-b border-gray-200 mb-6">
        <div className="flex space-x-6">
          {tabs.map(tab => (
            <button
              key={tab}
              className={`px-4 py-2 border-b-2 ${activeTab === tab ? 'border-primary text-primary font-medium' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'Summary' && (
      <>
      <div className="flex flex-wrap items-center space-x-4 mb-6">
        <div className="relative">
          <button
            className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            onClick={() => setShowDatePicker(!showDatePicker)}
          >
            <span>{dateRange.start && dateRange.end ? `${dateRange.start} - ${dateRange.end}` : 'Select date range'}</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          {showDatePicker && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-20 w-72">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">From</label>
                  <input type="date" value={dateRange.start} onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))} className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">To</label>
                  <input type="date" value={dateRange.end} onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))} className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm" />
                </div>
                <div className="flex space-x-2">
                  <button onClick={handleDateApply} className="flex-1 px-3 py-1 bg-primary text-white rounded-md text-sm hover:bg-primary/90">Apply</button>
                  <button onClick={handleDateReset} className="flex-1 px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-50">Reset</button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={projectFilterRef}>
          <button
            className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            onClick={() => setShowProjectFilter(!showProjectFilter)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <span>{selectedProject}</span>
            <ChevronDown className="w-3 h-3 text-gray-400" />
          </button>
          {showProjectFilter && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20 w-48 max-h-60 overflow-y-auto">
              <button
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${selectedProject === 'All' ? 'bg-primary/10 text-primary font-medium' : ''}`}
                onClick={() => { setSelectedProject('All'); setShowProjectFilter(false); }}
              >All Projects</button>
              {projects.map(p => (
                <button
                  key={p.id}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center space-x-2 ${selectedProject === p.name ? 'bg-primary/10 text-primary font-medium' : ''}`}
                  onClick={() => { setSelectedProject(p.name); setShowProjectFilter(false); }}
                >
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color || '#9CA3AF' }}></span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button className="px-3 py-1 border border-dashed border-gray-300 rounded-md text-sm text-gray-500 hover:bg-gray-50 transition-colors" onClick={() => showNotif('Additional filters coming soon!')}>
          + Add filter
        </button>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 mb-1">Total Hours</div>
          <div className="text-2xl font-bold">{totalHours}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 mb-1">Focus Days</div>
          <div className="text-2xl font-bold">{billableHours}</div>
          <div className="text-xs text-gray-400 mt-1">Based on project-assigned time</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 mb-1">Total Projects Amounts</div>
          <div className="text-2xl font-bold">{amount}</div>
          <div className="text-xs text-gray-400 mt-1">Estimated @ $50/hr</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 mb-1">Average Daily Hours</div>
          <div className="text-2xl font-bold">{averageDailyHours}</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <h3 className="font-medium mb-4">Duration by week</h3>
          <div className="h-64 flex items-end space-x-4">
            {weeklyData.length > 0 ? weeklyData.map((item, index) => {
              const maxHours = Math.max(...weeklyData.map(d => d.hours), 1);
              return (
                <div key={index} className="flex-1 flex flex-col items-center justify-end h-full">
                  <div className="w-full bg-primary rounded-t-md transition-all duration-300 hover:bg-primary/80 min-h-[2px]" style={{ height: `${(item.hours / maxHours) * 100}%` }}></div>
                  <div className="text-xs text-gray-500 mt-2 text-center">{item.label}</div>
                  <div className="text-xs font-medium mt-1">{item.hours}h</div>
                </div>
              );
            }) : (
              <div className="flex-1 flex items-center justify-center h-full"><span className="text-gray-400 text-sm">No data available</span></div>
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <h3 className="font-medium mb-4">Project distribution</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative w-28 h-28 flex-shrink-0">
              <div className="w-full h-full rounded-full" style={{
                background: projectDistribution.length > 0 && projectDistribution.some(p => p.percentage > 0)
                  ? `conic-gradient(${projectDistribution.map((p, i) => {
                      const start = projectDistribution.slice(0, i).reduce((s, x) => s + x.percentage, 0);
                      return `${p.color} ${start}% ${start + p.percentage}%`;
                    }).join(', ')})`
                  : '#E5E7EB'
              }}></div>
              <div className="absolute inset-5 rounded-full bg-white flex items-center justify-center">
                <div className="text-center">
                  <div className="text-sm font-semibold">{projectDistribution.filter(p => p.name !== 'Without proj').length}</div>
                  <div className="text-[10px] text-gray-500">Projects</div>
                </div>
              </div>
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              {projectDistribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center min-w-0">
                    <div className="w-2.5 h-2.5 rounded-full mr-1.5 flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                    <span className="text-xs truncate">{item.name}</span>
                  </div>
                  <span className="text-xs font-medium ml-1 flex-shrink-0">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <h3 className="font-medium mb-4">Project and member breakdown</h3>
        <div className="space-y-2">
          {projectBreakdown.map((item, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                <span>{item.name}</span>
              </div>
              <div className="flex items-center space-x-8">
                <span className="text-sm">{item.duration}</span>
                <span className="text-sm text-gray-500">{item.percentage}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      </>
      )}

      {activeTab === 'Detailed' && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500">Detailed view shows individual time entries grouped by project and date.</p>
          <p className="text-gray-400 text-sm mt-2">Coming soon</p>
        </div>
      )}
      {activeTab === 'Workload' && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500">Workload view shows team member allocation and capacity.</p>
          <p className="text-gray-400 text-sm mt-2">Coming soon</p>
        </div>
      )}
      {activeTab === 'Profitability' && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500">Profitability view shows revenue vs cost analysis by project.</p>
          <p className="text-gray-400 text-sm mt-2">Coming soon</p>
        </div>
      )}
      {activeTab === 'My reports' && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center">
          <p className="text-gray-500">Save and manage your custom report configurations.</p>
          <p className="text-gray-400 text-sm mt-2">Coming soon</p>
        </div>
      )}
      </>
      )}

      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-80">
            <h3 className="text-lg font-semibold mb-4">Export Report</h3>
            <p className="text-sm text-gray-600 mb-4">Export your report data as a CSV file.</p>
            <div className="flex justify-end space-x-2">
              <button className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50" onClick={() => setShowExportModal(false)}>Cancel</button>
              <button className="px-4 py-2 bg-primary text-white rounded-md text-sm hover:bg-primary/90" onClick={handleExportCSV}>Export CSV</button>
            </div>
          </div>
        </div>
      )}

      {showInvoiceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-80">
            <h3 className="text-lg font-semibold mb-4">Create Invoice</h3>
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Focus Days:</span><span className="font-medium">{billableHours}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Total Projects Amounts:</span><span className="font-medium">{amount}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Rate:</span><span className="font-medium">$50/hr</span></div>
            </div>
            <div className="flex justify-end space-x-2">
              <button className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50" onClick={() => setShowInvoiceModal(false)}>Cancel</button>
              <button className="px-4 py-2 bg-primary text-white rounded-md text-sm hover:bg-primary/90" onClick={handleCreateInvoice}>Download Invoice</button>
            </div>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-80">
            <h3 className="text-lg font-semibold mb-4">Save and Share</h3>
            <p className="text-sm text-gray-600 mb-4">Copy the report summary to your clipboard to share with others.</p>
            <div className="flex justify-end space-x-2">
              <button className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50" onClick={() => setShowShareModal(false)}>Cancel</button>
              <button className="px-4 py-2 bg-primary text-white rounded-md text-sm hover:bg-primary/90" onClick={handleShare}>Copy to Clipboard</button>
            </div>
          </div>
        </div>
      )}

      {notification && (
        <div className="fixed bottom-6 right-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 z-50">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          <span>{notification}</span>
        </div>
      )}
    </div>
  );
};

export default Reports;
