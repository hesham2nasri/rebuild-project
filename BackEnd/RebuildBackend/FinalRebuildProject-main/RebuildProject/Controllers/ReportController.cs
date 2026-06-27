using AutoMapper;
using BusinceLayer.EntitiesDTOS;
using BusinceLayer.Interfaces;
using BusinceLayer.Services;
using DataAccessLayer.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace RebuildProject.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportController : ControllerBase
    {
        private readonly IBaseService<Report, ReportDto, CreateReportDto, UpdateReportDto> _reportService;
        private readonly IMapper _mapper;
        private readonly IReportService reportService1;
        public ReportController(IBaseService<Report, ReportDto, CreateReportDto, UpdateReportDto> reportService
            ,IMapper mapper,IReportService reportservice)
        {
            _reportService = reportService;
            _mapper = mapper;    
            reportService1 = reportservice;
        }

        // GET: api/Report
        [HttpGet("all")]
        public async Task<IActionResult> GetAllReports()
        {
            var allReports = await _reportService.GetAllWithIncludeAsync(
                x => x.City,
                x => x.User,
                x => x.Category,
                x => x.Likes,
                x => x.Comments
            );

            return Ok(allReports);
        }

        [HttpGet("my-reports")]
        public async Task<IActionResult> GetMyReports()
        {
            // قراءة UserId من ClaimTypes.NameIdentifier
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized("UserId claim is missing or invalid");
            }

            var allReports = await _reportService.GetAllWithIncludeAsync(
               x => x.City,
                x => x.User,
                x => x.Category,
                x => x.Likes,
                x => x.Comments
            );

            var myReports = allReports.Where(r => r.UserId == userId);

            return Ok(myReports);
        }





        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var reports = await _reportService.GetAllWithIncludeAsync(
                x => x.City,
                x => x.User,
                x => x.Category,
                x => x.Likes,
                x => x.Comments,
                x => x.ReportImages,
                x => x.DonationCases
            );

            var report = reports.FirstOrDefault(r => r.ReportId == id);

            if (report == null)
                return NotFound($"Report with ID {id} not found.");

            return Ok(report);
        }


        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateReportDto createReportDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

         
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId))
                return Unauthorized();

          
            var report = _mapper.Map<Report>(createReportDto);

          
            report.UserId = userId;

          
            var createdReport = await reportService1.AddReportWithUserAsync(report, createReportDto.ImagesBase64);
           
            return CreatedAtAction(nameof(GetById), new { id = createdReport.ReportId }, createdReport);
        }
        // PUT: api/Report/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateReportDto updateReportDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _reportService.UpdateAsync(id, updateReportDto);
            if (!result)
                return NotFound($"Report with ID {id} not found.");

            return NoContent();
        }

        // DELETE: api/Report/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _reportService.DeleteAsync(id);
            if (!deleted)
                return NotFound($"Report with ID {id} not found.");

            return NoContent();
        }
        [HttpPost("{id}/like")]
        public async Task<IActionResult> LikeReport(int id)
        {
            var result = await reportService1.IncrementLikesAsync(id);
            if (!result)
                return NotFound();
            return Ok(new { message = "Liked successfully" });
        }

        //[HttpGet("popular")]
        //public async Task<IActionResult> GetPopularReports([FromQuery] int count = 10)
        //{
        //    var reports = await reportService1.GetMostLikedReportsAsync(count);
        //    return Ok(reports);
        //}

        [HttpGet("by-city/{cityId}")]
        public async Task<IActionResult> GetByCity(int cityId)
        {
            var reports = await reportService1.GetReportsByCityAsync(cityId);
            return Ok(reports);
        }
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin,SuperAdmin")] // بس Admin و SuperAdmin يقدروا يعدلوا
        public async Task<IActionResult> UpdateReportStatus(int id, [FromBody] UpdateStatusDto dto)
        {
           
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            string editorRole = User.FindFirst(ClaimTypes.Role).Value;
            // التحقق من وجود الـ User ID
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized("User not authenticated");

            // تحويل الـ User ID من string لـ int
            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized("Invalid user ID");

            // استدعاء الـ Service لتعديل الـ Status
            var result = await reportService1.UpdateReportStatusAsync(id, dto.Status, userId,editorRole);

            // التحقق من نجاح العملية
            if (!result)
                return NotFound(new { message = "Report not found" });

            // إرجاع استجابة نجاح
            return Ok(new
            {
                message = "Status updated successfully",
                reportId = id,
                newStatus = dto.Status,
                updatedBy = userId,
                updatedAt = DateTime.UtcNow
            });
        }
    }
}
