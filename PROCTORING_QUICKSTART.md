# Quick Start - Proctoring Layer

## Installation ✅

All files are already created and integrated. No npm packages to install.

## Usage

### For Developers

The proctoring layer is automatically applied to Coding and Aptitude interviews. No changes needed.

When a student clicks "Take Interview" on `/attend-interview`:

```
/interview/:id
    ↓
Detects interview type
    ↓
Wraps with ProctoringWrapper automatically
    ↓
Interview renders with monitoring
```

### To Add Custom Monitoring

In any child component of an interview:

```typescript
import { useProctoringContext } from '@/components/proctoring';

export default function MyInterviewComponent() {
  try {
    const { violations, isMonitoring } = useProctoringContext();
    
    return (
      <div>
        <h1>Interview</h1>
        {violations && (
          <p>Violations: {violations.totalViolations}</p>
        )}
      </div>
    );
  } catch {
    // Not wrapped in proctoring
    return <div>Regular component</div>;
  }
}
```

### To Configure Monitoring

Edit [src/components/student/Interview.tsx](src/components/student/Interview.tsx):

```typescript
<ProctoringWrapper
  type="coding"
  interviewId={id}
  enableFullscreen={false}           // Disable fullscreen
  blockCopyPaste={true}              // Allow copy/paste (dangerous!)
  enableTabMonitoring={true}         // Detect tab switches
  onViolation={(count) => {
    console.log(`Violation recorded: ${count}`);
  }}
  onPermissionBlocked={(missing) => {
    console.log(`Missing: ${missing}`);
  }}
>
  <CodingInterview interviewId={id} />
</ProctoringWrapper>
```

## Features Working Now

✅ **Tab Switch Detection**
- Automatically detects when student switches to another tab
- Shows warning toast: "⚠️ Tab switched detected"
- Records violation with timestamp

✅ **Window Blur Detection**
- Tracks window.blur and window.focus events
- Detects Alt+Tab and taskbar clicks
- Records as violation

✅ **Fullscreen Enforcement**
- Auto-requests fullscreen when interview starts (can be disabled)
- Detects if student exits fullscreen
- Records as violation

✅ **Permission Check**
- Blocks interview if camera/microphone permissions denied
- Shows clear UI explaining what's needed
- "Retry" button to re-request permissions

✅ **Copy/Paste Blocking**
- Blocks Ctrl+C (Cmd+C on Mac)
- Blocks Ctrl+V (Cmd+V on Mac)
- Shows toast warning on attempt
- Records as violation

✅ **Right-Click Blocking**
- Prevents context menu
- Records as violation

✅ **Developer Tools Blocking**
- Blocks F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
- Shows warning on attempt
- Records as violation

✅ **Warning Modal**
- Shows violation summary
- Lists recent violations
- Color-coded severity levels
- Clean, professional UI

✅ **Violation Tracking**
- Tracks all 8 violation types
- Calculates severity (0-10)
- Exports data as JSON (ready for backend)

## What's NOT Yet Implemented

❌ Face Detection - Phase 2
❌ Voice Monitoring - Phase 2  
❌ Backend Logging - Phase 2
❌ Screen Recording - Not in scope

## Testing

### Test Tab Switch Detection

1. Start a Coding or Aptitude interview
2. Click on another tab in your browser
3. ✅ Should see toast: "⚠️ Tab switched detected"
4. Return to interview tab
5. ✅ Interview should continue normally

### Test Permission Check

1. Go to browser settings → Permissions
2. Block "Camera" or "Microphone" for this site
3. Clear browser cookies to reset demo state
4. Start an interview
5. ✅ Should show "Permissions Required" blocking screen
6. Click "Retry" and allow permissions

### Test Copy/Paste Blocking

1. Start interview
2. Try Ctrl+C
3. ✅ Should see toast about action blocked
4. Try Ctrl+V
5. ✅ Should see toast about action blocked

### Test Dev Tools Blocking

1. Start interview
2. Press F12
3. ✅ Dev tools should NOT open (blocked)
4. Try Ctrl+Shift+I
5. ✅ Should NOT open

### Test Fullscreen

1. Start interview
2. ✅ Browser should auto-enter fullscreen
3. Press F11 or Esc to exit fullscreen
4. ✅ Modal should appear warning about fullscreen exit

## Disabling Features

If you want to disable a feature temporarily for testing:

In [Interview.tsx](src/components/student/Interview.tsx):

```typescript
<ProctoringWrapper
  type="coding"
  interviewId={id}
  enableFullscreen={false}      // Disable fullscreen
  enableTabMonitoring={false}   // Don't track tabs
  blockCopyPaste={false}        // Allow copy/paste (TEST ONLY!)
>
  <CodingInterview interviewId={id} />
</ProctoringWrapper>
```

## Monitoring Interview Flow

### Before Interview Starts
```
Student clicks "Take Interview"
    ↓
Interview router loads
    ↓
ProctoringWrapper initializes
    ↓
Permission check:
  - If GRANTED → Continue
  - If DENIED → Show blocking screen
```

### During Interview
```
Monitoring active:
  ✓ Tracking tab switches
  ✓ Tracking fullscreen status
  ✓ Blocking copy/paste/devtools
  ✓ Recording violations
  ✓ Showing warnings
```

### After Interview
```
Student submits interview
    ↓
Cleanup:
  ✓ Remove all event listeners
  ✓ Exit fullscreen
  ✓ Stop monitoring
  ✓ Redirect to report
```

## Data Exported

After each interview, violation data looks like:

```json
{
  "interviewId": "12345",
  "timestamp": "2024-05-23T10:30:45.123Z",
  "summary": {
    "totalViolations": 3,
    "tabSwitches": 2,
    "windowBlurs": 0,
    "fullscreenExits": 1,
    "copyAttempts": 0,
    "pasteAttempts": 0,
    "rightClicks": 0,
    "developerToolsAttempts": 0,
    "permissionDenials": 0,
    "severity": 5,
    "level": "moderate"
  },
  "details": [
    {
      "type": "TAB_SWITCH",
      "timestamp": "2024-05-23T10:30:50.123Z"
    },
    // ... more violations
  ]
}
```

This data can be sent to the backend in Phase 2.

## Common Questions

**Q: Will this affect Learn & Practice pages?**  
A: No. Proctoring is only applied to interview routes.

**Q: Will existing interviews break?**  
A: No. Wrapper is transparent and non-breaking.

**Q: Can I disable proctoring?**  
A: Yes, remove the wrapper from Interview.tsx or set all monitoring flags to false.

**Q: What about mobile devices?**  
A: Fullscreen may not work on mobile, but monitoring continues. Permission checks work normally.

**Q: Can students bypass the monitoring?**  
A: The system logs violations. Bypassing can be detected server-side.

**Q: When will face detection be added?**  
A: Phase 2 - designed to plug in easily without code changes.

## Next Steps for Phase 2

1. **Backend Integration**
   - Send violation data to server
   - Store violations in database
   - Analytics dashboard

2. **Face Detection**
   - Add @tensorflow-models/face-detection
   - Check if face is in frame
   - Track face movements

3. **Voice Monitoring**
   - Monitor audio levels
   - Detect background noise
   - Check for unusual patterns

4. **Advanced Monitoring**
   - Mouse movement tracking
   - Keystroke dynamics
   - Time-based analytics

## File Locations

| File | Purpose |
|------|---------|
| [types.ts](src/components/proctoring/types.ts) | Type definitions |
| [violationTracker.ts](src/components/proctoring/violationTracker.ts) | Violation state management |
| [useFullscreen.ts](src/components/proctoring/useFullscreen.ts) | Fullscreen detection |
| [useTabMonitor.ts](src/components/proctoring/useTabMonitor.ts) | Tab monitoring |
| [usePermissionCheck.ts](src/components/proctoring/usePermissionCheck.ts) | Permission checks |
| [useInputBlocker.ts](src/components/proctoring/useInputBlocker.ts) | Input blocking |
| [useProctoring.ts](src/components/proctoring/useProctoring.ts) | Main hook |
| [ProctoringWrapper.tsx](src/components/proctoring/ProctoringWrapper.tsx) | React wrapper |
| [WarningModal.tsx](src/components/proctoring/WarningModal.tsx) | Warning UI |
| [PermissionBlockUI.tsx](src/components/proctoring/PermissionBlockUI.tsx) | Permission UI |
| [index.ts](src/components/proctoring/index.ts) | Public exports |

---

## Support

For detailed documentation, see [PROCTORING_IMPLEMENTATION.md](PROCTORING_IMPLEMENTATION.md)

For troubleshooting, see the [Troubleshooting](PROCTORING_IMPLEMENTATION.md#-troubleshooting) section.
