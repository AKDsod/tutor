
async function runTest() {
    const baseUrl = 'http://localhost:3000';
    const studentId = 'TEST_BOT_01';

    console.log('--- Starting System Verification ---');

    // 1. Register Student
    console.log(`\n1. Registering Student (${studentId})...`);
    try {
        const res = await fetch(`${baseUrl}/api/admin/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                keystudentID: studentId,
                fullname: 'Test Bot User',
                nickname: 'Bot',
                phone: '0000000000',
                classroom: 'Test Class'
            })
        });
        const data = await res.json();
        if (res.ok) {
            console.log('✅ Registration Successful:', data);
        } else {
            console.error('❌ Registration Failed:', data);
            return;
        }
    } catch (e) {
        console.error('❌ Connection Error (Register):', e.message);
        return;
    }

    // 2. Login Student
    console.log(`\n2. Logging in Student (${studentId})...`);
    try {
        const res = await fetch(`${baseUrl}/api/student/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: studentId })
        });
        const data = await res.json();
        if (res.ok && data.success) {
            console.log('✅ Login Successful:', data.student.fullname);
        } else {
            console.error('❌ Login Failed:', data);
        }
    } catch (e) {
        console.error('❌ Connection Error (Login):', e.message);
    }

    // 3. Cleanup (Delete Student)
    console.log(`\n3. Cleaning up (${studentId})...`);
    try {
        const res = await fetch(`${baseUrl}/api/admin/students`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: studentId })
        });
        const data = await res.json();
        if (res.ok) {
            console.log('✅ Cleanup Successful:', data);
        } else {
            console.error('❌ Cleanup Failed:', data);
        }
    } catch (e) {
        console.error('❌ Connection Error (Cleanup):', e.message);
    }

    console.log('\n--- Verification Complete ---');
}

runTest();
