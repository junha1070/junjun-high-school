// 준준고등학교 방 서버: 게임 페이지를 내주고, 같은 방 사람들의 위치·채팅·친구·DM·송금을 이어 준다
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Net.WebSockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Threading;
using System.Threading.Channels;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

public class Msg { public string from { get; set; } public string t { get; set; } public long at { get; set; } public long pay { get; set; } }
public class Account { public string id { get; set; } public string nick { get; set; } = ""; public long money { get; set; } = 10000; public HashSet<string> friends { get; set; } = new(); public HashSet<string> asked { get; set; } = new(); public Dictionary<string, int> unread { get; set; } = new(); public List<string> paid { get; set; } = new(); public List<string> tx { get; set; } = new(); }
public class Data { public Dictionary<string, Account> accounts { get; set; } = new(); public Dictionary<string, List<Msg>> dm { get; set; } = new(); }

class Client {
    public Account A; public Room R; public WebSocket W; public string Look = "{}", Pet = "{}", Zone = ""; public double X, Z; public JsonElement? Pos; public bool Dirty;
    public readonly Dictionary<int, Pic> Pics = new(); public int PicN; public readonly Channel<byte[]> Out = Channel.CreateBounded<byte[]>(256); public readonly CancellationTokenSource Stop = new(); public double Tokens = 60; public long Last = Environment.TickCount64, ChatAt; public int Strikes;
    public void Send(object o) { if (!Out.Writer.TryWrite(JsonSerializer.SerializeToUtf8Bytes(o, Hub.J))) Stop.Cancel(); }
}
class Pic { public int V; public string Img, T, A; }
class Room { public string Code; public List<Client> C = new(); public long EmptyAt; }

static class Hub {
    public static readonly JsonSerializerOptions J = new() { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping };
    const int RoomMax = 8, Rooms = 50, ClientMax = 120; const int PicMax = 121000; static readonly System.Text.RegularExpressions.Regex PicOk = new("^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$"); const double NearDist = 12; static readonly object L = new(); static readonly Dictionary<string, Room> rooms = new(); static readonly Dictionary<string, Client> online = new(); static Data D = new(); static readonly Dictionary<string, Account> byId = new(); static bool dirty; static string file; static int sockets; public static string[] Links = Array.Empty<string>();
    static long Now => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    static string Rand(string abc, int n) => new(Enumerable.Range(0, n).Select(_ => abc[RandomNumberGenerator.GetInt32(abc.Length)]).ToArray());
    static string Hash(string s) { using var h = SHA256.Create(); return Convert.ToHexString(h.ComputeHash(Encoding.UTF8.GetBytes(s))); }
    static string Pair(string a, string b) => string.CompareOrdinal(a, b) < 0 ? a + "|" + b : b + "|" + a;
    static string Clean(string s, int n) { s = new string((s ?? "").Where(c => !char.IsControl(c)).ToArray()).Trim(); return s.Length > n ? s.Substring(0, n) : s; }

    public static void Load(string f) { file = f; Directory.CreateDirectory(Path.GetDirectoryName(f)); if (File.Exists(f)) D = JsonSerializer.Deserialize<Data>(File.ReadAllText(f)) ?? new(); foreach (var a in D.accounts.Values) byId[a.id] = a; }
    public static void Save() { string s; lock (L) { if (!dirty) return; dirty = false; s = JsonSerializer.Serialize(D, J); } try { File.WriteAllText(file + ".tmp", s); File.Move(file + ".tmp", file, true); } catch (IOException e) { Console.WriteLine("저장 실패: " + e.Message); lock (L) dirty = true; } }

    static string S(JsonElement m, string k) => m.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : "";
    static double N(JsonElement m, string k) => m.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetDouble(out var d) && double.IsFinite(d) ? Math.Clamp(d, -1000, 1000) : 0;
    static string Obj(JsonElement m, string k) => m.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Object && v.GetRawText().Length <= 700 ? v.GetRawText() : "{}";
    static JsonElement Raw(string s) { using var d = JsonDocument.Parse(s); return d.RootElement.Clone(); }

    static object Who(Client c) => new { c.A.id, c.A.nick, look = Raw(c.Look), pet = Raw(c.Pet), pos = c.Pos };
    static object Friend(string id) { byId.TryGetValue(id, out var a); online.TryGetValue(id, out var c); return new { id, nick = a?.nick ?? "?", on = c != null, room = c?.R.Code, zone = c?.Zone }; }
    static object Social(Account a) => new { k = "social", a.money, a.unread, friends = a.friends.Select(Friend), asks = byId.Values.Where(o => o.asked.Contains(a.id)).Select(o => new { o.id, o.nick }), asked = a.asked };
    static void Push(string id) { if (online.TryGetValue(id, out var c)) c.Send(Social(c.A)); }
    static void PushFriends(Account a) { foreach (var f in a.friends) Push(f); }
    static void All(Room r, object o, Client not = null) { foreach (var c in r.C) if (c != not) c.Send(o); }
    static void Err(Client c, string t) => c.Send(new { k = "err", t });

    static string Join(Client c, JsonElement m) {
        var key = S(m, "key"); if (key.Length < 20 || key.Length > 80) return "접속 정보가 올바르지 않아요."; var nick = Clean(S(m, "nick"), 10); if (nick == "") return "닉네임을 먼저 정해 주세요.";
        var code = Clean(S(m, "room"), 5).ToUpperInvariant(); Room r; var valid = code.Length == 5 && code.All(ch => Abc.Contains(ch));
        if (code == "") { if (rooms.Count >= Rooms) return "지금은 방을 더 만들 수 없어요."; do code = Rand(Abc, 5); while (rooms.ContainsKey(code)); rooms[code] = r = new Room { Code = code }; }
        else if (!rooms.TryGetValue(code, out r)) { if (!valid || !(m.TryGetProperty("re", out var re) && re.ValueKind == JsonValueKind.True) || rooms.Count >= Rooms) return "그런 방이 없어요. 코드를 다시 확인해 주세요."; rooms[code] = r = new Room { Code = code }; }
        var h = Hash(key); D.accounts.TryGetValue(h, out var a); if (r.C.Count(o => o.A != a) >= RoomMax) return $"방이 가득 찼어요. 한 방에 {RoomMax}명까지 들어올 수 있어요.";
        if (a == null) { a = new Account(); do a.id = Rand("abcdefghijkmnpqrstuvwxyz23456789", 8); while (byId.ContainsKey(a.id)); D.accounts[h] = a; byId[a.id] = a; }
        if (online.TryGetValue(a.id, out var old)) { old.Send(new { k = "bye", t = "다른 창에서 같은 캐릭터로 접속했어요." }); Leave(old); old.Out.Writer.TryComplete(); }
        a.nick = nick; dirty = true; c.A = a; c.R = r; c.Look = Obj(m, "look"); c.Pet = Obj(m, "pet"); online[a.id] = c; c.Send(new { k = "welcome", a.id, room = r.Code, links = Links, max = RoomMax, players = r.C.Select(Who) }); foreach (var o in r.C) foreach (var (s, p) in o.Pics) c.Send(new { k = "gal", o.A.id, s, v = p.V, t = p.T, a = p.A }); r.C.Add(c); c.Send(Social(a)); All(r, new { k = "join", p = Who(c) }, c); PushFriends(a); return null;
    }
    public const string Abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    static void Leave(Client c) { if (c.R == null) return; var r = c.R; r.C.Remove(c); c.R = null; if (online.TryGetValue(c.A.id, out var o) && o == c) online.Remove(c.A.id); All(r, new { k = "leave", c.A.id }); if (r.C.Count == 0) r.EmptyAt = Now; PushFriends(c.A); }

    static void Handle(Client c, JsonElement m) {
        var k = S(m, "k"); var a = c.A; var to = S(m, "to"); byId.TryGetValue(to, out var T); if (T == a) T = null;
        switch (k) {
            case "pos": { var z = Clean(S(m, "z"), 16); c.X = N(m, "x"); c.Z = N(m, "zz"); double[] pet = null; if (m.TryGetProperty("c", out var q) && q.ValueKind == JsonValueKind.Array && q.GetArrayLength() == 5) pet = q.EnumerateArray().Select(v => v.ValueKind == JsonValueKind.Number && v.TryGetDouble(out var d) && double.IsFinite(d) ? Math.Clamp(d, -1000, 1000) : 0).ToArray(); c.Pos = Raw(JsonSerializer.Serialize(new { a.id, z, x = c.X, zz = c.Z, y = N(m, "y"), a = N(m, "a"), lv = (int)N(m, "lv"), h = (int)Math.Clamp(N(m, "h"), 0, 31), c = pet }, J)); c.Dirty = true; if (z != c.Zone) { c.Zone = z; PushFriends(a); } break; }
            case "look": { var n = Clean(S(m, "nick"), 10); if (n != "") a.nick = n; c.Look = Obj(m, "look"); c.Pet = Obj(m, "pet"); dirty = true; All(c.R, new { k = "look", p = Who(c) }, c); break; }
            case "chat": { var t = Clean(S(m, "t"), 60); if (t == "") break; if (Now - c.ChatAt < 400) { Err(c, "조금만 천천히 말해 주세요."); break; } c.ChatAt = Now; var near = S(m, "s") == "near"; foreach (var o in c.R.C) if (o == c || !near || o.Zone == c.Zone && Math.Sqrt((o.X - c.X) * (o.X - c.X) + (o.Z - c.Z) * (o.Z - c.Z)) <= NearDist) o.Send(new { k = "chat", a.id, a.nick, t, s = near ? "near" : "all" }); break; }
            case "emote": { var e = (int)N(m, "e"); if (e >= 0 && e < 10) All(c.R, new { k = "emote", a.id, e }, c); break; }
            case "pic": { // 박물관 그림: 방에 있는 동안만 들고 있다가, 보겠다는 사람에게만 보낸다
                int s = (int)N(m, "s"); var img = S(m, "img"); if (s < 0 || s > 7 || img.Length > PicMax || !PicOk.IsMatch(img)) break; var p = c.Pics[s] = new Pic { V = ++c.PicN, Img = img, T = Clean(S(m, "t"), 20), A = Clean(S(m, "a"), 10) }; All(c.R, new { k = "gal", a.id, s, v = p.V, t = p.T, a = p.A, fresh = true }, c); break; }
            case "picget": { int s = (int)N(m, "s"); var o = c.R.C.FirstOrDefault(q => q.A.id == to); if (o != null && o.Pics.TryGetValue(s, out var p)) c.Send(new { k = "pic", o.A.id, s, v = p.V, img = p.Img }); break; }
            case "show": { if (c.Zone == "hall") All(c.R, new { k = "show", a.id, s = Math.Clamp((int)N(m, "s"), 5, 40), p = Clean(S(m, "p"), 12) }, c); break; }
            case "tx": { // 게임에서 벌거나 쓴 돈. 같은 번호는 한 번만 반영한다
                var n = S(m, "n"); if (n.Length < 8 || n.Length > 40 || !m.TryGetProperty("amt", out var v) || v.ValueKind != JsonValueKind.Number || !v.TryGetInt64(out var d) || d < -10_000_000 || d > 10_000_000) { c.Send(new { k = "tx", n, ok = false }); break; }
                if (!a.tx.Contains(n)) { a.money = Math.Clamp(a.money + d, 0, 1_000_000_000_000); a.tx.Add(n); if (a.tx.Count > 400) a.tx.RemoveAt(0); dirty = true; } c.Send(new { k = "tx", n, ok = true }); Push(a.id); break; }
            case "ask": { if (T == null || a.friends.Contains(T.id)) break; if (T.asked.Remove(a.id)) { Befriend(a, T); break; } if (!c.R.C.Any(o => o.A == T)) { Err(c, "같은 방에 있는 사람에게만 친구를 신청할 수 있어요."); break; } if (a.asked.Count >= 50) { Err(c, "답을 기다리는 친구 신청이 너무 많아요."); break; } if (a.asked.Add(T.id)) { dirty = true; if (online.TryGetValue(T.id, out var o)) o.Send(new { k = "ask", a.id, a.nick }); Push(T.id); Push(a.id); } break; }
            case "answer": { if (T == null || !T.asked.Remove(a.id)) break; dirty = true; if (m.TryGetProperty("ok", out var ok) && ok.ValueKind == JsonValueKind.True) Befriend(a, T); else { Push(a.id); Push(T.id); } break; }
            case "unfriend": { if (T == null || !a.friends.Remove(T.id)) break; T.friends.Remove(a.id); dirty = true; Push(a.id); Push(T.id); break; }
            case "dm": { var t = Clean(S(m, "t"), 200); if (T == null || t == "") break; if (!a.friends.Contains(T.id)) { Err(c, "친구에게만 메시지를 보낼 수 있어요."); break; } Dm(a, T, new Msg { from = a.id, t = t, at = Now }); break; }
            case "dms": { if (T == null) break; if (a.unread.Remove(T.id)) { dirty = true; Push(a.id); } D.dm.TryGetValue(Pair(a.id, T.id), out var list); c.Send(new { k = "dms", with = T.id, list = list ?? new List<Msg>() }); break; }
            case "pay": {
                var n = S(m, "n"); long amt = m.TryGetProperty("amt", out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetInt64(out var q) ? q : 0; if (n.Length < 8 || n.Length > 40) break; if (a.paid.Contains(n)) { c.Send(new { k = "paid", n, ok = true }); break; }
                string e = T == null || !a.friends.Contains(T.id) ? "친구에게만 돈을 보낼 수 있어요." : amt < 1 ? "보낼 금액을 1원 이상 적어 주세요." : amt > a.money ? "가진 돈보다 많이 보낼 수 없어요." : null; if (e != null) { c.Send(new { k = "paid", n, ok = false, t = e }); break; }
                a.money -= amt; T.money += amt; a.paid.Add(n); if (a.paid.Count > 40) a.paid.RemoveAt(0); dirty = true; Dm(a, T, new Msg { from = a.id, t = "", pay = amt, at = Now }); Push(a.id); c.Send(new { k = "paid", n, ok = true, amt }); break; }
        }
    }
    static void Befriend(Account a, Account b) { a.asked.Remove(b.id); b.asked.Remove(a.id); a.friends.Add(b.id); b.friends.Add(a.id); dirty = true; foreach (var (x, y) in new[] { (a, b), (b, a) }) { Push(x.id); if (online.TryGetValue(x.id, out var o)) o.Send(new { k = "friend", y.id, y.nick }); } }
    static void Dm(Account a, Account b, Msg g) { var p = Pair(a.id, b.id); if (!D.dm.TryGetValue(p, out var l)) D.dm[p] = l = new(); l.Add(g); if (l.Count > 100) l.RemoveAt(0); b.unread[a.id] = b.unread.GetValueOrDefault(a.id) + 1; dirty = true; Push(b.id); foreach (var (x, y) in new[] { (a, b), (b, a) }) if (online.TryGetValue(x.id, out var o)) o.Send(new { k = "dm", with = y.id, a.nick, m = g }); }

    public static void Tick() { lock (L) { foreach (var r in rooms.Values.ToList()) { if (r.C.Count == 0) { if (r.EmptyAt > 0 && Now - r.EmptyAt > 600000) rooms.Remove(r.Code); continue; } var mv = r.C.Where(c => c.Dirty).ToList(); if (mv.Count == 0) continue; foreach (var c in r.C) { var l = mv.Where(o => o != c).Select(o => o.Pos).ToList(); if (l.Count > 0) c.Send(new { k = "pos", l }); } foreach (var c in mv) c.Dirty = false; } } }

    static bool Grow(ref byte[] b) { if (b.Length >= 131072) return false; Array.Resize(ref b, Math.Min(131072, b.Length * 4)); return true; } // 그림을 보낼 때만 받는 칸을 넓힌다
    public static async Task Run(WebSocket ws) {
        if (Interlocked.Increment(ref sockets) > ClientMax) { Interlocked.Decrement(ref sockets); ws.Abort(); return; }
        var c = new Client { W = ws }; var pump = Task.Run(async () => { try { await foreach (var b in c.Out.Reader.ReadAllAsync(c.Stop.Token)) await ws.SendAsync(b, WebSocketMessageType.Text, true, c.Stop.Token); if (ws.State == WebSocketState.Open || ws.State == WebSocketState.CloseReceived) await ws.CloseOutputAsync(WebSocketCloseStatus.NormalClosure, "", CancellationToken.None); } catch (Exception e) when (e is OperationCanceledException or WebSocketException or IOException) { } });
        var buf = new byte[4096]; using var hello = new CancellationTokenSource(10000); using var link = CancellationTokenSource.CreateLinkedTokenSource(hello.Token, c.Stop.Token);
        try {
            while (ws.State == WebSocketState.Open) {
                int n = 0; WebSocketReceiveResult r; do { r = await ws.ReceiveAsync(new ArraySegment<byte>(buf, n, buf.Length - n), c.A == null ? link.Token : c.Stop.Token); n += r.Count; } while (!r.EndOfMessage && (n < buf.Length || c.A != null && Grow(ref buf))); if (r.MessageType != WebSocketMessageType.Text || !r.EndOfMessage) break;
                var now = Environment.TickCount64; c.Tokens = Math.Min(60, c.Tokens + (now - c.Last) * .03); c.Last = now; if (--c.Tokens < 0) { if (++c.Strikes > 200) break; continue; }
                JsonElement m; try { using var d = JsonDocument.Parse(buf.AsMemory(0, n)); m = d.RootElement.Clone(); } catch (JsonException) { break; } if (m.ValueKind != JsonValueKind.Object) break;
                lock (L) { if (c.A == null) { if (S(m, "k") != "hello") break; var e = Join(c, m); if (e != null) { c.Send(new { k = "bye", t = e }); break; } } else if (c.R != null) Handle(c, m); else break; }
            }
        } catch (Exception e) when (e is OperationCanceledException or WebSocketException or IOException) { } finally { lock (L) Leave(c); c.Out.Writer.TryComplete(); await Task.WhenAny(pump, Task.Delay(2000)); c.Stop.Cancel(); Interlocked.Decrement(ref sockets); }
    }
}

public static class Program {
    static readonly HashSet<string> Sounds = new() { ".mp3", ".wav", ".ogg" };
    static IEnumerable<string> Lan() => NetworkInterface.GetAllNetworkInterfaces().Where(n => n.OperationalStatus == OperationalStatus.Up && n.NetworkInterfaceType != NetworkInterfaceType.Loopback && n.GetIPProperties().GatewayAddresses.Any(g => g.Address.AddressFamily == AddressFamily.InterNetwork && !g.Address.Equals(IPAddress.Any))).SelectMany(n => n.GetIPProperties().UnicastAddresses).Where(u => u.Address.AddressFamily == AddressFamily.InterNetwork).Select(u => u.Address.ToString()).Distinct();
    public static async Task Main(string[] args) {
        Console.OutputEncoding = Encoding.UTF8; string Arg(string n, string d) { var i = Array.IndexOf(args, n); return i >= 0 && i + 1 < args.Length ? args[i + 1] : d; }
        bool lan = args.Contains("--lan"); int port = int.Parse(Arg("--port", "5080")); var root = Path.GetFullPath(Arg("--root", Path.Combine(AppContext.BaseDirectory, "..", ".."))); var page = Path.Combine(root, "index.html"); if (!File.Exists(page)) { Console.WriteLine("index.html을 찾지 못했습니다: " + page); return; }
        Hub.Load(Arg("--data", Path.Combine(root, "server", "data", "players.json"))); if (lan) Hub.Links = Lan().Select(ip => $"http://{ip}:{port}/").ToArray();
        var host = new HostBuilder().ConfigureLogging(l => { l.ClearProviders(); l.AddConsole(); l.SetMinimumLevel(LogLevel.Warning); }).ConfigureWebHost(w => w.UseKestrel(o => { o.AddServerHeader = false; if (lan) o.ListenAnyIP(port); else o.ListenLocalhost(port); }).Configure(app => {
            app.Use(async (x, next) => { var h = x.Request.Host.Host; if (h != "localhost" && !IPAddress.TryParse(h.Trim('[', ']'), out _)) { x.Response.StatusCode = 400; return; } x.Response.Headers["X-Content-Type-Options"] = "nosniff"; x.Response.Headers["X-Frame-Options"] = "DENY"; x.Response.Headers["Referrer-Policy"] = "no-referrer"; await next(); });
            app.UseWebSockets(new WebSocketOptions { KeepAliveInterval = TimeSpan.FromSeconds(20) });
            app.Run(async x => {
                var p = x.Request.Path.Value ?? "/";
                if (p == "/ws") { if (!x.WebSockets.IsWebSocketRequest || !Uri.TryCreate(x.Request.Headers["Origin"], UriKind.Absolute, out var o) || o.Authority != x.Request.Host.Value) { x.Response.StatusCode = 403; return; } using var ws = await x.WebSockets.AcceptWebSocketAsync(); await Hub.Run(ws); return; }
                if (x.Request.Method != "GET" && x.Request.Method != "HEAD") { x.Response.StatusCode = 405; return; }
                if (p == "/" || p == "/index.html") { x.Response.ContentType = "text/html; charset=utf-8"; x.Response.Headers["Cache-Control"] = "no-cache"; await x.Response.SendFileAsync(page); return; }
                if (p.StartsWith("/소리/")) { var n = p.Substring(4); var d = "소리"; if (n.StartsWith("음악/")) { n = n.Substring(3); d = Path.Combine(d, "음악"); } var f = Path.Combine(root, d, Path.GetFileName(n)); if (n == Path.GetFileName(n) && Sounds.Contains(Path.GetExtension(f)) && File.Exists(f)) { x.Response.ContentType = Path.GetExtension(f) switch { ".mp3" => "audio/mpeg", ".wav" => "audio/wav", _ => "audio/ogg" }; await x.Response.SendFileAsync(f); return; } }
                x.Response.StatusCode = 404;
            });
        })).Build();
        try { await host.StartAsync(); } catch (IOException) { Console.WriteLine($"{port}번 포트를 이미 쓰고 있습니다. 먼저 켜 둔 서버 창이 있는지 확인해 주세요."); if (args.Contains("--open")) Console.ReadKey(); return; }
        Console.WriteLine($"\n  준준고등학교 서버가 켜졌습니다.\n\n  내 접속 주소: http://localhost:{port}/"); foreach (var l in Hub.Links) Console.WriteLine($"  같은 와이파이 주소: {l}"); Console.WriteLine(lan ? "\n  같은 와이파이의 사람들이 들어올 수 있습니다." : "\n  이 PC에서만 접속할 수 있습니다."); Console.WriteLine("  이 창을 닫으면 서버가 꺼집니다.\n");
        if (args.Contains("--open")) try { System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo($"http://localhost:{port}/") { UseShellExecute = true }); } catch (Exception e) { Console.WriteLine("브라우저를 열지 못했습니다: " + e.Message); }
        using var t1 = new Timer(_ => Hub.Tick(), null, 100, 100); using var t2 = new Timer(_ => Hub.Save(), null, 2000, 2000); await host.WaitForShutdownAsync(); Hub.Save();
    }
}
