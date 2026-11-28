import axios from "axios";

const BASE_URL = "http://localhost:5000/api/v1";

interface AuditResult {
  endpoint: string;
  method: string;
  testCase: string;
  expectedStatus: number;
  actualStatus: number;
  durationMs: number;
  passed: boolean;
  notes?: string;
}

const results: AuditResult[] = [];

async function testEndpoint(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  testCase: string,
  expectedStatus: number,
  data?: any,
  token?: string
) {
  const start = Date.now();
  let actualStatus = 0;
  let responseData: any = null;

  try {
    const res = await axios({
      method,
      url: `${BASE_URL}${path}`,
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      validateStatus: () => true, // capture all status codes
    });
    actualStatus = res.status;
    responseData = res.data;
  } catch (err: any) {
    actualStatus = err.response ? err.response.status : 500;
    responseData = err.response ? err.response.data : err.message;
  }

  const durationMs = Date.now() - start;
  const passed = actualStatus === expectedStatus;

  results.push({
    endpoint: path,
    method,
    testCase,
    expectedStatus,
    actualStatus,
    durationMs,
    passed,
    notes: passed ? "OK" : `Failed: Expected ${expectedStatus}, received ${actualStatus}. Resp: ${JSON.stringify(responseData).slice(0, 100)}`,
  });

  return responseData;
}

async function runAudit() {
  console.log("=== STARTING FULL API & SECURITY AUDIT ===");

  // 1. Health & Meta
  await testEndpoint("GET", "/../../health", "System healthcheck probe", 200);
  await testEndpoint("GET", "/../../ready", "System readiness probe", 200);
  await testEndpoint("GET", "", "Base API v1 status metadata", 200);

  // 2. Authentication: Valid & Invalid
  await testEndpoint("POST", "/auth/register", "Register with weak password (invalid)", 400, {
    name: "Bad User",
    email: "bad@example.com",
    password: "short",
  });

  await testEndpoint("POST", "/auth/register", "Register with malformed email (invalid)", 400, {
    name: "Bad User",
    email: "not-an-email",
    password: "Password@123",
  });

  const regRes = await testEndpoint("POST", "/auth/register", "Register valid consumer", 201, {
    name: "Audit Tester",
    email: `audit.${Date.now()}@example.com`,
    password: "SecurePassword@123",
  });

  await testEndpoint("POST", "/auth/login", "Login with wrong password (invalid)", 401, {
    email: "consumer@resolve-ai.internal",
    password: "WrongPassword@999",
  });

  const loginRes = await testEndpoint("POST", "/auth/login", "Login with valid consumer credentials", 200, {
    email: "consumer@resolve-ai.internal",
    password: "Consumer@12345",
  });
  const consumerToken = loginRes?.data?.accessToken;

  const adminLoginRes = await testEndpoint("POST", "/auth/login", "Login with valid admin credentials", 200, {
    email: "admin@resolve-ai.internal",
    password: "Admin@12345",
  });
  const adminToken = adminLoginRes?.data?.accessToken;

  await testEndpoint("GET", "/auth/me", "Get current user without token (unauthorized)", 401);
  await testEndpoint("GET", "/auth/me", "Get current user with consumer token", 200, undefined, consumerToken);

  // 3. Complaints CRUD & State Machine
  await testEndpoint("GET", "/complaints", "List complaints without token (unauthorized)", 401);
  await testEndpoint("GET", "/complaints", "List consumer complaints", 200, undefined, consumerToken);

  await testEndpoint("POST", "/complaints", "Create complaint with missing fields (invalid)", 400, {
    title: "No",
  }, consumerToken);

  const newComplaint = await testEndpoint("POST", "/complaints", "Create valid consumer complaint", 201, {
    title: "Overheating Power Supply Unit",
    description: "Component reached 95C and failed within warranty. Merchant refused RMA ticket.",
    category: "ELECTRONICS_AND_APPLIANCES",
    companyName: "PowerHardware Retailers Ltd",
    productName: "MegaWatt 750W Gold",
    purchaseAmount: 8990,
  }, consumerToken);
  const complaintId = newComplaint?.data?.id;

  if (complaintId) {
    await testEndpoint("GET", `/complaints/${complaintId}`, "Get complaint detail", 200, undefined, consumerToken);

    await testEndpoint("PATCH", `/complaints/${complaintId}`, "Update complaint attributes", 200, {
      productName: "MegaWatt 750W Gold V2",
    }, consumerToken);

    // Illegal Transition: DRAFT cannot go directly to RESOLVED
    await testEndpoint("POST", `/complaints/${complaintId}/transition`, "Illegal transition DRAFT -> RESOLVED (invalid)", 400, {
      newStatus: "RESOLVED",
      description: "Trying to skip verification",
    }, consumerToken);

    // Legal Transition: DRAFT -> SUBMITTED
    await testEndpoint("POST", `/complaints/${complaintId}/transition`, "Legal transition DRAFT -> SUBMITTED", 200, {
      newStatus: "SUBMITTED",
      description: "Formal consumer grievance submitted with invoice details",
    }, consumerToken);
  }

  // 4. AI Analysis & RAG Assistant
  await testEndpoint("POST", "/ai/ask", "RAG inquiry without token (unauthorized)", 401, {
    question: "What is Section 35 of CPA 2019?",
  });

  await testEndpoint("POST", "/ai/ask", "Grounded RAG statutory inquiry", 200, {
    question: "What is Section 35 of the Consumer Protection Act 2019?",
  }, consumerToken);

  // 5. Letter Generation & Drafts
  if (complaintId) {
    const draftRes = await testEndpoint("POST", `/complaints/${complaintId}/generate-letter`, "Synthesize formal 15-day cure notice", 201, undefined, consumerToken);
    const draftId = draftRes?.data?.id;

    await testEndpoint("GET", `/complaints/${complaintId}/drafts`, "List complaint drafts", 200, undefined, consumerToken);

    if (draftId) {
      await testEndpoint("GET", `/drafts/${draftId}`, "Get draft by id", 200, undefined, consumerToken);
      await testEndpoint("GET", `/drafts/${draftId}/export`, "Export legal notice as HTML", 200, undefined, consumerToken);
    }
  }

  // 6. Notifications & Reminders
  await testEndpoint("GET", "/notifications", "Get user notifications", 200, undefined, consumerToken);
  await testEndpoint("POST", "/notifications/mark-all-read", "Mark all notifications read", 200, undefined, consumerToken);

  await testEndpoint("GET", "/reminders", "Get user reminders", 200, undefined, consumerToken);
  await testEndpoint("POST", "/reminders", "Schedule follow-up reminder with past date (invalid schema)", 400, {
    title: "Bad reminder",
    scheduledAt: "invalid-date",
  }, consumerToken);

  await testEndpoint("POST", "/reminders", "Schedule follow-up reminder", 201, {
    title: "Check merchant response to 15-day notice",
    scheduledAt: "2026-12-15T10:00:00.000Z",
    complaintId,
  }, consumerToken);

  // 7. Role-Based Access Control (RBAC)
  await testEndpoint("GET", "/admin/analytics", "Consumer access to admin analytics (forbidden)", 403, undefined, consumerToken);
  await testEndpoint("GET", "/admin/analytics", "Admin access to admin analytics", 200, undefined, adminToken);
  await testEndpoint("GET", "/admin/users", "Admin access to user directory", 200, undefined, adminToken);
  await testEndpoint("GET", "/admin/knowledge-sources", "Admin access to knowledge sources", 200, undefined, adminToken);

  console.log("\n=== AUDIT RESULTS SUMMARY ===");
  console.table(results.map(r => ({
    Endpoint: `${r.method} ${r.endpoint}`,
    Test: r.testCase,
    Expected: r.expectedStatus,
    Actual: r.actualStatus,
    Duration: `${r.durationMs}ms`,
    Result: r.passed ? "PASS" : "FAIL",
  })));

  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  console.log(`\nTotal Endpoints & Workflows Tested: ${total}`);
  console.log(`Passed: ${passed} | Failed: ${failed}`);
  console.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);
}

runAudit();
