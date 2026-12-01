using System.Security.Claims;
using LoginApi.Models;
using LoginApi.Services;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LoginApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IAntiforgery _antiforgery;

    public AuthController(IAuthService authService, IAntiforgery antiforgery)
    {
        _authService = authService;
        _antiforgery = antiforgery;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<SessionResponse>> Login([FromBody] LoginRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { message = "Datos de inicio de sesión inválidos.", errors = ModelState });

        var user = _authService.ValidateCredentials(request.Username, request.Password);
        if (user is null)
            return Unauthorized(new { message = "Credenciales inválidas." });

        // Regeneración de sesión ante cada inicio de sesión exitoso
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        HttpContext.Session.Clear();

        var sessionId = Guid.NewGuid().ToString("N");
        var expiresAt = DateTimeOffset.UtcNow.AddMinutes(30);

        var claims = new List<Claim>
        {
            new(ClaimTypes.Name, user.Username),
            new(ClaimTypes.Role, user.Role),
            new("sid", sessionId)
        };

        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        var principal = new ClaimsPrincipal(identity);

        var authProperties = new AuthenticationProperties
        {
            IsPersistent = true,
            ExpiresUtc = expiresAt,
            AllowRefresh = true
        };

        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            principal,
            authProperties);

        HttpContext.Session.SetString("ActiveSessionId", sessionId);

        // Genera y expone el token CSRF/XSRF para peticiones mutadoras desde Angular
        var tokens = _antiforgery.GetAndStoreTokens(HttpContext);
        if (!string.IsNullOrEmpty(tokens.RequestToken))
        {
            Response.Cookies.Append("XSRF-TOKEN", tokens.RequestToken, new CookieOptions
            {
                HttpOnly = false,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = expiresAt
            });
        }

        return Ok(new SessionResponse
        {
            IsAuthenticated = true,
            Username = user.Username,
            Role = user.Role,
            ExpiresAt = expiresAt
        });
    }

    [HttpGet("me")]
    public ActionResult<SessionResponse> Me()
    {
        if (User.Identity?.IsAuthenticated != true)
            return Unauthorized(new { message = "Sesión no activa o expirada." });

        var username = User.Identity.Name ?? string.Empty;
        var role = User.FindFirstValue(ClaimTypes.Role) ?? "User";
        var expClaim = User.FindFirstValue("exp");

        DateTimeOffset? expiresAt = null;
        if (long.TryParse(expClaim, out var unixSeconds))
            expiresAt = DateTimeOffset.FromUnixTimeSeconds(unixSeconds);

        return Ok(new SessionResponse
        {
            IsAuthenticated = true,
            Username = username,
            Role = role,
            ExpiresAt = expiresAt
        });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        HttpContext.Session.Clear();

        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            Path = "/"
        };

        Response.Cookies.Delete("uniandes.auth.session", cookieOptions);
        Response.Cookies.Delete("XSRF-TOKEN", new CookieOptions
        {
            HttpOnly = false,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            Path = "/"
        });

        return Ok(new { message = "Sesión cerrada correctamente." });
    }

    [HttpGet("admin-check")]
    [Authorize(Roles = "Admin")]
    public IActionResult AdminCheck()
    {
        return Ok(new { message = "Acceso concedido a recurso administrativo." });
    }
}