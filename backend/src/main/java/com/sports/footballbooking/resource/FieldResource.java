package com.sports.footballbooking.resource;

import com.sports.footballbooking.dto.FieldRequest;
import com.sports.footballbooking.dto.FieldResponse;
import com.sports.footballbooking.dto.SlotResponse;
import com.sports.footballbooking.service.FieldService;
import jakarta.annotation.security.RolesAllowed;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Path("/fields")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class FieldResource {

    @Inject
    private FieldService fieldService;

    @GET
    public List<FieldResponse> listFields(
            @QueryParam("city") String city,
            @QueryParam("fieldType") String fieldType,
            @QueryParam("maxPrice") BigDecimal maxPrice,
            @QueryParam("indoor") Boolean indoor,
            @QueryParam("hasLights") Boolean hasLights,
            @QueryParam("page") @DefaultValue("0") Integer page,
            @QueryParam("size") @DefaultValue("20") Integer size) {
        return fieldService.searchApprovedFields(city, fieldType, maxPrice, indoor, hasLights, page, size);
    }

    @GET
    @Path("/{id}")
    public FieldResponse getField(@PathParam("id") UUID id, @Context SecurityContext sec) {
        UUID currentUserId = extractUserId(sec);
        boolean isAdmin = sec != null && sec.isUserInRole("ADMIN");
        return fieldService.getFieldDetails(id, currentUserId, isAdmin);
    }

    @GET
    @Path("/{id}/slots")
    public List<SlotResponse> getSlots(
            @PathParam("id") UUID id,
            @QueryParam("date") String dateStr,
            @Context SecurityContext sec) {
        LocalDate date = (dateStr != null && !dateStr.isBlank()) ? LocalDate.parse(dateStr) : null;
        UUID currentUserId = extractUserId(sec);
        boolean isAdmin = sec != null && sec.isUserInRole("ADMIN");
        return fieldService.getFieldSlots(id, date, currentUserId, isAdmin);
    }

    @POST
    @RolesAllowed("ADMIN")
    public Response createField(@Context SecurityContext sec, @Valid FieldRequest req) {
        UUID adminId = UUID.fromString(sec.getUserPrincipal().getName());
        FieldResponse created = fieldService.createField(adminId, req);
        return Response.status(Response.Status.CREATED).entity(created).build();
    }

    @PUT
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public FieldResponse updateField(@PathParam("id") UUID id, @Context SecurityContext sec, @Valid FieldRequest req) {
        UUID callerId = UUID.fromString(sec.getUserPrincipal().getName());
        boolean isAdmin = sec.isUserInRole("ADMIN");
        return fieldService.updateField(id, callerId, isAdmin, req);
    }

    @DELETE
    @Path("/{id}")
    @RolesAllowed("ADMIN")
    public Response deleteField(@PathParam("id") UUID id, @Context SecurityContext sec) {
        boolean isAdmin = sec.isUserInRole("ADMIN");
        fieldService.deleteField(id, isAdmin);
        return Response.noContent().build();
    }

    @PUT
    @Path("/{id}/photo")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @RolesAllowed("ADMIN")
    public FieldResponse uploadPhoto(
            @PathParam("id") UUID id,
            @Context SecurityContext sec,
            @Context jakarta.servlet.http.HttpServletRequest request,
            List<jakarta.ws.rs.core.EntityPart> parts) throws java.io.IOException, jakarta.servlet.ServletException {
        UUID callerId = UUID.fromString(sec.getUserPrincipal().getName());
        boolean isAdmin = sec.isUserInRole("ADMIN");

        java.io.InputStream stream = null;
        if (parts != null && !parts.isEmpty()) {
            jakarta.ws.rs.core.EntityPart filePart = parts.stream()
                    .filter(p -> "file".equalsIgnoreCase(p.getName()))
                    .findFirst()
                    .orElseGet(() -> parts.stream()
                            .filter(p -> p.getFileName().isPresent())
                            .findFirst()
                            .orElse(parts.get(0)));
            stream = filePart.getContent();
        } else if (request != null) {
            jakarta.servlet.http.Part servletPart = request.getPart("file");
            if (servletPart == null && request.getParts() != null && !request.getParts().isEmpty()) {
                servletPart = request.getParts().iterator().next();
            }
            if (servletPart != null) {
                stream = servletPart.getInputStream();
            }
        }

        if (stream == null) {
            throw new BadRequestException("Part 'file' manquante dans le formulaire");
        }

        return fieldService.uploadPhoto(id, callerId, isAdmin, stream);
    }

    @DELETE
    @Path("/{id}/photo")
    @RolesAllowed("ADMIN")
    public Response deletePhoto(@PathParam("id") UUID id, @Context SecurityContext sec) {
        UUID callerId = UUID.fromString(sec.getUserPrincipal().getName());
        boolean isAdmin = sec.isUserInRole("ADMIN");
        fieldService.deletePhoto(id, callerId, isAdmin);
        return Response.noContent().build();
    }

    @GET
    @Path("/{id}/photo")
    @Produces({"image/jpeg", "image/png", "image/webp"})
    public Response getPhoto(@PathParam("id") UUID id, @Context SecurityContext sec) {
        UUID callerId = extractUserId(sec);
        boolean isAdmin = sec != null && sec.isUserInRole("ADMIN");
        FieldService.PhotoData photo = fieldService.getPhoto(id, callerId, isAdmin);
        return Response.ok(photo.bytes(), photo.contentType())
                .header("X-Content-Type-Options", "nosniff")
                .header("Cache-Control", "private, max-age=3600")
                .build();
    }

    private UUID extractUserId(SecurityContext sec) {
        if (sec != null && sec.getUserPrincipal() != null && sec.getUserPrincipal().getName() != null) {
            try {
                return UUID.fromString(sec.getUserPrincipal().getName());
            } catch (IllegalArgumentException ignored) {}
        }
        return null;
    }
}
