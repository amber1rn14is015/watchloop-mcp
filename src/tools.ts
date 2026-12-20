export interface McpToolAnnotations {
  title: string
  readOnlyHint: boolean
  destructiveHint: boolean
  idempotentHint: boolean
  openWorldHint: boolean
}

export interface McpToolDefinition {
  name: string
  description: string
  annotations: McpToolAnnotations
  inputSchema: Record<string, unknown>
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'list_loops',
    description:
      'List all heartbeat and HTTP check loops/monitors for the organization, with current statuses and ping URLs.',
    annotations: {
      title: 'List Loops',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['all', 'up', 'down', 'new', 'paused'],
          description: "Filter by loop status. Defaults to 'all'.",
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional tag filter.',
        },
      },
    },
  },
  {
    name: 'get_loop',
    description: 'Get full details of a specific loop by its ID or slug.',
    annotations: {
      title: 'Get Loop Details',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID or slug of the loop.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'create_loop',
    description:
      "Create a new heartbeat monitor (dead man's switch) or HTTP check loop. Returns loop details and its unique ping URL.",
    annotations: {
      title: 'Create Loop',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Name of the loop (e.g., "Daily Database Backup" or "API Health Check").',
        },
        interval_seconds: {
          type: 'integer',
          minimum: 60,
          description: 'Expected time between pings in seconds (min: 60, default: 300).',
        },
        grace_period_seconds: {
          type: 'integer',
          minimum: 0,
          description: 'Grace period before raising an alert when a ping is late (min: 0, default: 300).',
        },
        cron_expr: {
          type: 'string',
          description: 'Optional cron schedule expression (e.g., "0 2 * * *" for daily at 2 AM).',
        },
        timezone: {
          type: 'string',
          description: 'Timezone for cron expression (default: "UTC").',
        },
        check_type: {
          type: 'string',
          enum: ['heartbeat', 'http'],
          description:
            'Monitor type: "heartbeat" (inbound pings) or "http" (WatchLoop actively checks a URL). Default: "heartbeat".',
        },
        check_url: {
          type: 'string',
          description: 'Target URL to check when check_type is "http".',
        },
        check_expected_status: {
          type: 'integer',
          minimum: 100,
          maximum: 599,
          description: 'Expected HTTP status code for HTTP check (default: 200).',
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional tags for grouping.',
        },
        escalation_interval_seconds: {
          type: 'integer',
          minimum: 60,
          description: 'Reminder escalation interval in seconds for ongoing incidents (Business plan).',
        },
      },
      required: ['name'],
    },
  },
  {
    name: 'update_loop',
    description:
      'Edit or update an existing loop configuration (name, intervals, cron schedule, check type, etc.).',
    annotations: {
      title: 'Update Loop',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the loop to edit.',
        },
        name: {
          type: 'string',
          description: 'Updated name for the loop.',
        },
        interval_seconds: {
          type: 'integer',
          minimum: 60,
          description: 'Updated interval in seconds.',
        },
        grace_period_seconds: {
          type: 'integer',
          minimum: 0,
          description: 'Updated grace period in seconds.',
        },
        cron_expr: {
          type: 'string',
          description: 'Updated cron expression or empty string to unset.',
        },
        timezone: {
          type: 'string',
          description: 'Updated timezone.',
        },
        check_type: {
          type: 'string',
          enum: ['heartbeat', 'http'],
          description: 'Updated check type.',
        },
        check_url: {
          type: 'string',
          description: 'Updated check URL for HTTP checks.',
        },
        check_expected_status: {
          type: 'integer',
          minimum: 100,
          maximum: 599,
          description: 'Updated expected HTTP status code.',
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Updated tags array.',
        },
        status: {
          type: 'string',
          enum: ['new', 'up', 'down', 'paused'],
          description: 'Set loop status (e.g., "paused" to suspend alerts).',
        },
        escalation_interval_seconds: {
          type: 'integer',
          minimum: 60,
          description: 'Escalation interval in seconds.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'delete_loop',
    description: 'Permanently delete a loop and its associated ping history and incidents.',
    annotations: {
      title: 'Delete Loop',
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the loop to delete.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'pause_loop',
    description: 'Pause monitoring and alerts for a loop.',
    annotations: {
      title: 'Pause Loop',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the loop to pause.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'resume_loop',
    description: 'Resume monitoring for a paused loop, resetting the expected ping window.',
    annotations: {
      title: 'Resume Loop',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the loop to resume.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'get_loop_pings',
    description: 'Get recent ping history for a loop, including timestamps, durations, and client IPs.',
    annotations: {
      title: 'Get Loop Ping History',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the loop.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          description: 'Maximum number of pings to return (default: 20).',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'trigger_loop_check',
    description: 'Manually trigger an immediate HTTP check for an HTTP-type loop.',
    annotations: {
      title: 'Trigger HTTP Loop Check',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the HTTP loop to check.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'list_cron_jobs',
    description:
      'List all outbound scheduled cron jobs for the organization, including their schedules and last run status.',
    annotations: {
      title: 'List Cron Jobs',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['all', 'active', 'paused'],
          description: "Filter by status: 'all', 'active', or 'paused'. Default: 'all'.",
        },
      },
    },
  },
  {
    name: 'get_cron_job',
    description: 'Get full details of a scheduled cron job by its ID.',
    annotations: {
      title: 'Get Cron Job Details',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'create_cron_job',
    description:
      'Create a new scheduled cron job that WatchLoop calls on a cron schedule (HTTP GET, POST, PUT, etc.).',
    annotations: {
      title: 'Create Cron Job',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Name of the cron job (e.g., "Hourly Sync" or "Daily Cleanup").',
        },
        target_url: {
          type: 'string',
          description: 'Public HTTP(S) URL for WatchLoop to call.',
        },
        target_method: {
          type: 'string',
          enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'],
          description: 'HTTP method to use (default: GET).',
        },
        cron_expr: {
          type: 'string',
          description: 'Standard 5-field cron expression (e.g., "*/15 * * * *" or "0 0 * * *").',
        },
        timezone: {
          type: 'string',
          description: 'Timezone for the cron expression (default: UTC).',
        },
        headers: {
          type: 'object',
          description:
            'Custom HTTP headers to include with the request (e.g. {"Authorization": "Bearer ...", "Content-Type": "application/json"}).',
        },
        body: {
          type: 'string',
          description: 'Request payload body (for POST, PUT, PATCH).',
        },
        timeout_seconds: {
          type: 'integer',
          minimum: 1,
          maximum: 60,
          description: 'Request timeout in seconds (default: 30, max: 60).',
        },
        expected_status: {
          type: 'integer',
          minimum: 100,
          maximum: 599,
          description: 'Expected HTTP status code. If omitted, any 2xx response is treated as success.',
        },
        follow_redirects: {
          type: 'boolean',
          description: 'Whether to follow HTTP 3xx redirects (default: true).',
        },
        notify: {
          type: 'string',
          enum: ['fail', 'never'],
          description: 'When to send alerts: "fail" (on failure and recovery) or "never". Default: fail.',
        },
        renotify_interval_seconds: {
          type: 'integer',
          minimum: 60,
          description: 'Alert renotification interval in seconds while failing (default: 3600).',
        },
      },
      required: ['name', 'target_url', 'cron_expr'],
    },
  },
  {
    name: 'update_cron_job',
    description:
      'Edit or update an existing scheduled cron job (name, URL, method, headers, cron schedule, status, etc.).',
    annotations: {
      title: 'Update Cron Job',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job to update.',
        },
        name: { type: 'string' },
        target_url: { type: 'string' },
        target_method: {
          type: 'string',
          enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'],
        },
        cron_expr: { type: 'string' },
        timezone: { type: 'string' },
        headers: { type: 'object' },
        body: { type: 'string' },
        timeout_seconds: { type: 'integer', minimum: 1, maximum: 60 },
        expected_status: { type: 'integer', minimum: 100, maximum: 599 },
        follow_redirects: { type: 'boolean' },
        notify: { type: 'string', enum: ['fail', 'never'] },
        renotify_interval_seconds: { type: 'integer', minimum: 60 },
        status: { type: 'string', enum: ['active', 'paused'] },
      },
      required: ['id'],
    },
  },
  {
    name: 'delete_cron_job',
    description: 'Permanently delete a scheduled cron job and its execution history.',
    annotations: {
      title: 'Delete Cron Job',
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job to delete.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'pause_cron_job',
    description: 'Pause a scheduled cron job so it stops executing on its schedule.',
    annotations: {
      title: 'Pause Cron Job',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job to pause.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'resume_cron_job',
    description: 'Resume a paused cron job and recompute its next scheduled execution time.',
    annotations: {
      title: 'Resume Cron Job',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job to resume.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'run_cron_job',
    description:
      'Immediately trigger an on-demand test execution of a cron job and return the HTTP response status, duration, and preview.',
    annotations: {
      title: 'Run Cron Job Now',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job to execute immediately.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'get_cron_job_runs',
    description:
      'Get execution history and logs for a cron job, including status, duration, error messages, and response previews.',
    annotations: {
      title: 'Get Cron Job Run History',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'The UUID of the cron job.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          description: 'Maximum number of runs to return (default: 20).',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'get_overview',
    description:
      'Get an executive summary of your monitors: counts of active/down/paused loops, cron job stats, and recent open incidents.',
    annotations: {
      title: 'Get WatchLoop Overview',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
]
